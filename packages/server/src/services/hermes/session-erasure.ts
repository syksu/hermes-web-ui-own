import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'fs'
import { basename, isAbsolute, join, relative, resolve } from 'path'
import { config } from '../../config'
import { getDb } from '../../db/index'
import { getProfileDir } from './hermes-profile'
import { getProfileUploadDir } from './upload-paths'

const UPLOAD_NAME_RE = /^[0-9a-f]{16}(?:\.[A-Za-z0-9._-]+)?$/
const MAX_LOG_BYTES = 50 * 1024 * 1024

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeSlashes(value: string): string {
  return value.replace(/\\\\/g, '/').replace(/\\/g, '/')
}

export function extractUploadPathsFromText(
  texts: string[],
  uploadDir: string,
): string[] {
  const normalizedDir = normalizeSlashes(resolve(uploadDir)).replace(/\/+$/, '')
  if (!normalizedDir) return []
  const text = normalizeSlashes(texts.filter(Boolean).join('\n'))
  if (!text) return []
  const re = new RegExp(`${escapeRegExp(normalizedDir)}/[0-9a-f]{16}(?:\\.[A-Za-z0-9._-]+)?`, 'g')
  const found = new Set<string>()
  for (const match of text.matchAll(re)) {
    const candidate = resolve(match[0])
    const rel = relative(resolve(uploadDir), candidate)
    if (!rel || rel.startsWith('..') || isAbsolute(rel)) continue
    if (!UPLOAD_NAME_RE.test(basename(candidate))) continue
    found.add(candidate)
  }
  return [...found]
}

export function collectSessionUploadPaths(sessionId: string, profile: string): string[] {
  const db = getDb()
  if (!db) return []
  try {
    const rows = db.prepare(
      'SELECT content, display_content, tool_calls FROM messages WHERE session_id = ?',
    ).all(sessionId) as Array<{ content?: string | null; display_content?: string | null; tool_calls?: string | null }>
    const texts = rows.flatMap(row => [row.content || '', row.display_content || '', row.tool_calls || ''])
    return extractUploadPathsFromText(texts, getProfileUploadDir(profile))
  } catch {
    return []
  }
}

export function deleteSessionUploadsIfUnreferenced(sessionId: string, paths: string[]): number {
  if (paths.length === 0) return 0
  const db = getDb()
  if (!db) return 0
  let deleted = 0
  try {
    const referenced = db.prepare(`
      SELECT 1 FROM messages
      WHERE session_id != ?
        AND (
          instr(COALESCE(content, ''), ?) > 0
          OR instr(COALESCE(display_content, ''), ?) > 0
          OR instr(COALESCE(tool_calls, ''), ?) > 0
        )
      LIMIT 1
    `)
    for (const path of paths) {
      if (referenced.get(sessionId, path, path, path)) continue
      if (!existsSync(path)) continue
      try {
        unlinkSync(path)
        deleted++
      } catch {
        // Files owned by another process should not abort session deletion.
      }
    }
  } catch {
    return deleted
  }
  return deleted
}

function collectLogFiles(dir: string, out: Set<string>): void {
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      collectLogFiles(full, out)
      continue
    }
    if (entry.isFile() && /\.log(?:\.\d+)?$/.test(entry.name)) out.add(full)
  }
}

export function scrubSessionLogs(sessionId: string, profile: string): number {
  if (!sessionId) return 0
  const files = new Set<string>()
  collectLogFiles(join(config.appHome, 'logs'), files)
  const startupLog = join(config.appHome, 'server.log')
  if (existsSync(startupLog)) files.add(startupLog)
  collectLogFiles(join(getProfileDir(profile), 'logs'), files)
  collectLogFiles(join(getProfileDir('default'), 'logs'), files)

  let scrubbed = 0
  for (const file of files) {
    try {
      const stat = statSync(file)
      if (!stat.isFile() || stat.size > MAX_LOG_BYTES) continue
      const content = readFileSync(file, 'utf8')
      if (!content.includes(sessionId)) continue
      const kept = content
        .split('\n')
        .filter(line => !line.includes(sessionId))
        .join('\n')
      if (kept === content) continue
      writeFileSync(file, kept, 'utf8')
      scrubbed++
    } catch {
      // Best effort: an unreadable or concurrently-rotated log must not block deletion.
    }
  }
  return scrubbed
}
