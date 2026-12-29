import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('session deletion removes usage rows', () => {
  let db: any = null

  beforeEach(async () => {
    vi.resetModules()
    const { DatabaseSync } = await import('node:sqlite')
    db = new DatabaseSync(':memory:')
    vi.doMock('../../packages/server/src/db/index', () => ({
      getDb: () => db,
      isSqliteAvailable: () => true,
      getStoragePath: () => ':memory:',
    }))
    const { initAllHermesTables } = await import('../../packages/server/src/db/hermes/schemas')
    initAllHermesTables()
  })

  afterEach(() => {
    db?.close()
    db = null
    vi.doUnmock('../../packages/server/src/db/index')
    vi.resetModules()
  })

  it('deletes session_usage rows together with the session', async () => {
    const { addMessage, createSession, deleteSession, getSession } = await import(
      '../../packages/server/src/db/hermes/session-store'
    )
    createSession({ id: 'session-usage', source: 'cli' })
    addMessage({ session_id: 'session-usage', role: 'user', content: 'hello' })
    db.prepare('INSERT INTO session_usage (session_id, input_tokens, output_tokens) VALUES (?, ?, ?)')
      .run('session-usage', 10, 20)
    db.prepare('INSERT INTO session_usage (session_id) VALUES (?)').run('other-session')

    expect(
      (db.prepare('SELECT COUNT(*) AS n FROM session_usage WHERE session_id = ?').get('session-usage') as any).n,
    ).toBe(1)

    expect(deleteSession('session-usage')).toBe(true)

    expect(getSession('session-usage')).toBeNull()
    expect(
      (db.prepare('SELECT COUNT(*) AS n FROM session_usage WHERE session_id = ?').get('session-usage') as any).n,
    ).toBe(0)
    expect(
      (db.prepare('SELECT COUNT(*) AS n FROM messages WHERE session_id = ?').get('session-usage') as any).n,
    ).toBe(0)
    expect(
      (db.prepare('SELECT COUNT(*) AS n FROM session_usage WHERE session_id = ?').get('other-session') as any).n,
    ).toBe(1)
  })
})
