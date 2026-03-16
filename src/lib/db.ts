import fs from 'fs'
import path from 'path'
import os from 'os'

type SqlJsDb = any

// Use /tmp on serverless (Vercel), project root locally
const isVercel = process.env.VERCEL === '1'
const DB_PATH = isVercel
  ? path.join(os.tmpdir(), 'gc-devocional.db')
  : path.join(process.cwd(), 'gc-devocional.db')

class DbWrapper {
  constructor(private db: SqlJsDb, private dbPath: string) {}

  private save() {
    const data = this.db.export()
    fs.writeFileSync(this.dbPath, Buffer.from(data))
  }

  exec(sql: string) {
    this.db.run(sql)
    this.save()
  }

  prepare(sql: string) {
    const self = this
    return {
      run(...params: any[]) {
        self.db.run(sql, params)
        const stmt = self.db.prepare('SELECT last_insert_rowid()')
        let lastId = 0
        if (stmt.step()) {
          const row = stmt.getAsObject()
          lastId = row['last_insert_rowid()'] || 0
        }
        stmt.free()
        self.save()
        return { lastInsertRowid: lastId }
      },
      get(...params: any[]) {
        const stmt = self.db.prepare(sql)
        if (params.length > 0) stmt.bind(params)
        let result: any = undefined
        if (stmt.step()) {
          result = stmt.getAsObject()
        }
        stmt.free()
        return result
      },
      all(...params: any[]) {
        const stmt = self.db.prepare(sql)
        if (params.length > 0) stmt.bind(params)
        const results: any[] = []
        while (stmt.step()) {
          results.push(stmt.getAsObject())
        }
        stmt.free()
        return results
      },
    }
  }
}

let wrapper: DbWrapper | null = null
let initPromise: Promise<DbWrapper> | null = null

export async function getDb(): Promise<DbWrapper> {
  if (wrapper) return wrapper

  if (!initPromise) {
    initPromise = (async () => {
      const initSqlJs = require('sql.js')
      let sqlOptions: any = {}

      // On Vercel serverless, we need to fetch the WASM binary manually
      // because the filesystem doesn't have it bundled
      if (process.env.VERCEL === '1') {
        const wasmUrl = 'https://sql.js.org/dist/sql-wasm.wasm'
        const response = await fetch(wasmUrl)
        const wasmBinary = await response.arrayBuffer()
        sqlOptions = { wasmBinary: new Uint8Array(wasmBinary) }
      }

      const SQL = await initSqlJs(sqlOptions)
      let db: SqlJsDb
      if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH)
        db = new SQL.Database(buffer)
      } else {
        db = new SQL.Database()
      }
      wrapper = new DbWrapper(db, DB_PATH)
      initSchema(wrapper)
      return wrapper
    })()
  }

  return initPromise
}

function initSchema(db: DbWrapper) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('supervisor', 'leader', 'member')),
      gc_id INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gcs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      leader_id INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reading_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL,
      books TEXT NOT NULL,
      chapters_per_day INTEGER NOT NULL DEFAULT 2,
      weekdays TEXT NOT NULL DEFAULT '[1,2,3,4,5]',
      created_by INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_id INTEGER,
      date TEXT NOT NULL,
      chapters TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      daily_reading_id INTEGER,
      completed_at TEXT DEFAULT (datetime('now'))
    );
  `)

  // Migration: add weekdays column if it doesn't exist
  try {
    db.prepare('SELECT weekdays FROM reading_plans LIMIT 1').get()
  } catch {
    try { db.exec("ALTER TABLE reading_plans ADD COLUMN weekdays TEXT NOT NULL DEFAULT '[1,2,3,4,5]'") } catch {}
  }

  const supervisor = db.prepare('SELECT id FROM users WHERE role = ?').get('supervisor')
  if (!supervisor) {
    const bcrypt = require('bcryptjs')
    const hash = bcrypt.hashSync('admin123', 10)
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run('Supervisor', 'admin@gcdevocional.com', hash, 'supervisor')
  }
}
