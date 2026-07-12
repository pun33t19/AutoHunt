import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'jobhunter.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

let db = null;
let SQL = null;

async function initDb() {
  if (db) return db;
  SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  setupSchema();
  return db;
}

function saveDb() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function setupSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS preferences (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      job_title TEXT DEFAULT '',
      keywords TEXT DEFAULT '',
      remote_only INTEGER DEFAULT 0,
      salary_min INTEGER DEFAULT 0,
      salary_max INTEGER DEFAULT 0,
      salary_currency TEXT DEFAULT 'USD',
      location TEXT DEFAULT '',
      experience_level TEXT DEFAULT '',
      min_match_score INTEGER DEFAULT 30,
      digest_time TEXT DEFAULT '08:00',
      email_to TEXT DEFAULT ''
    );
    INSERT OR IGNORE INTO preferences (id) VALUES (1);

    CREATE TABLE IF NOT EXISTS resume (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      filename TEXT DEFAULT '',
      raw_text TEXT DEFAULT '',
      keywords TEXT DEFAULT '[]',
      updated_at TEXT DEFAULT (datetime('now'))
    );
    INSERT OR IGNORE INTO resume (id) VALUES (1);

    CREATE TABLE IF NOT EXISTS email_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      smtp_host TEXT DEFAULT 'smtp.gmail.com',
      smtp_port INTEGER DEFAULT 587,
      smtp_user TEXT DEFAULT '',
      smtp_pass TEXT DEFAULT '',
      email_to TEXT DEFAULT '',
      digest_time TEXT DEFAULT '08:00',
      enabled INTEGER DEFAULT 1
    );
    INSERT OR IGNORE INTO email_settings (id) VALUES (1);

    CREATE TABLE IF NOT EXISTS watchlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL UNIQUE,
      ats_platform TEXT DEFAULT NULL,
      ats_slug TEXT DEFAULT NULL,
      detected_at TEXT DEFAULT NULL,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS job_runs (
      id TEXT PRIMARY KEY,
      run_at TEXT DEFAULT (datetime('now')),
      jobs_found INTEGER DEFAULT 0,
      jobs_emailed INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      error TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS saved_jobs (
      id TEXT PRIMARY KEY,
      run_id TEXT,
      title TEXT,
      company TEXT,
      location TEXT,
      salary TEXT,
      url TEXT,
      description TEXT,
      source TEXT,
      match_score REAL DEFAULT 0,
      remote INTEGER DEFAULT 0,
      posted_at TEXT,
      saved_at TEXT DEFAULT (datetime('now'))
    );
  `);
  saveDb();
}

function runQuery(stmt, params = []) {
  if (!db) throw new Error('DB not initialized');
  db.run(stmt, params);
  saveDb();
}

function getOne(stmt, params = []) {
  if (!db) throw new Error('DB not initialized');
  const res = db.exec(stmt, params);
  if (!res.length || !res[0].values.length) return null;
  const cols = res[0].columns;
  const vals = res[0].values[0];
  return Object.fromEntries(cols.map((c, i) => [c, vals[i]]));
}

function getAll(stmt, params = []) {
  if (!db) throw new Error('DB not initialized');
  const res = db.exec(stmt, params);
  if (!res.length) return [];
  const cols = res[0].columns;
  return res[0].values.map(vals => Object.fromEntries(cols.map((c, i) => [c, vals[i]])));
}

// ---- Public API ----

export async function ensureDb() {
  if (!db) await initDb();
}

export function getPreferences() {
  return getOne('SELECT * FROM preferences WHERE id = 1');
}

export function updatePreferences(data) {
  const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
  runQuery(`UPDATE preferences SET ${fields} WHERE id = 1`, Object.values(data));
  return getPreferences();
}

export function getResume() {
  const r = getOne('SELECT * FROM resume WHERE id = 1');
  if (r) r.keywords = JSON.parse(r.keywords || '[]');
  return r;
}

export function updateResume(data) {
  runQuery(
    `UPDATE resume SET filename = ?, raw_text = ?, keywords = ?, updated_at = datetime('now') WHERE id = 1`,
    [data.filename, data.raw_text, JSON.stringify(data.keywords)]
  );
  return getResume();
}

export function getEmailSettings() {
  return getOne('SELECT * FROM email_settings WHERE id = 1');
}

export function updateEmailSettings(data) {
  const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
  runQuery(`UPDATE email_settings SET ${fields} WHERE id = 1`, Object.values(data));
  return getEmailSettings();
}

export function getWatchlist() {
  return getAll('SELECT * FROM watchlist WHERE active = 1 ORDER BY company_name');
}

export function addToWatchlist(company_name) {
  try {
    runQuery('INSERT OR IGNORE INTO watchlist (company_name) VALUES (?)', [company_name.trim()]);
  } catch { /* ignore dup */ }
  return getWatchlist();
}

export function updateWatchlistEntry(id, data) {
  const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
  runQuery(`UPDATE watchlist SET ${fields} WHERE id = ?`, [...Object.values(data), id]);
}

export function removeFromWatchlist(id) {
  runQuery('UPDATE watchlist SET active = 0 WHERE id = ?', [id]);
  return getWatchlist();
}

export function createRun(id) {
  runQuery('INSERT INTO job_runs (id) VALUES (?)', [id]);
}

export function updateRun(id, data) {
  const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
  runQuery(`UPDATE job_runs SET ${fields} WHERE id = ?`, [...Object.values(data), id]);
}

export function saveJobs(jobs) {
  for (const job of jobs) {
    try {
      runQuery(
        `INSERT OR IGNORE INTO saved_jobs (id, run_id, title, company, location, salary, url, description, source, match_score, remote, posted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [job.id, job.run_id, job.title, job.company, job.location, job.salary, job.url, job.description, job.source, job.match_score, job.remote ? 1 : 0, job.posted_at]
      );
    } catch { /* skip dupes */ }
  }
}

export function getRunHistory(limit = 20) {
  return getAll('SELECT * FROM job_runs ORDER BY run_at DESC LIMIT ?', [limit]);
}

export function getJobsForRun(run_id) {
  return getAll('SELECT * FROM saved_jobs WHERE run_id = ? ORDER BY match_score DESC', [run_id]);
}

export function getLatestJobs(limit = 100) {
  return getAll(`
    SELECT j.* FROM saved_jobs j
    JOIN job_runs r ON j.run_id = r.id
    ORDER BY j.match_score DESC, j.saved_at DESC
    LIMIT ?
  `, [limit]);
}
