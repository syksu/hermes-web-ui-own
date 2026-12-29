import { rmSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { extractUploadPathsFromText } from '../../packages/server/src/services/hermes/session-erasure'

const dirs: string[] = []

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe('session erasure upload references', () => {
  it('extracts only 16-hex upload files under the profile upload directory', () => {
    const dir = mkdtempSync(join(tmpdir(), 'hermes-upload-'))
    dirs.push(dir)
    const upload = join(dir, '0123456789abcdef.png')
    const other = join(dir, 'notes.txt')
    writeFileSync(upload, 'x')
    writeFileSync(other, 'x')
    const text = JSON.stringify([{ type: 'image', path: upload }, { type: 'file', path: other }])
    expect(extractUploadPathsFromText([text], dir)).toEqual([upload])
  })

  it('ignores paths outside the profile upload directory', () => {
    const dir = mkdtempSync(join(tmpdir(), 'hermes-upload-'))
    dirs.push(dir)
    const otherDir = mkdtempSync(join(tmpdir(), 'hermes-other-'))
    dirs.push(otherDir)
    const outside = join(otherDir, '0123456789abcdef.png')
    writeFileSync(outside, 'x')
    expect(extractUploadPathsFromText([outside], dir)).toEqual([])
  })
})
