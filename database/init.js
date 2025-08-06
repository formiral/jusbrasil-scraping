const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'jusbrasil.db');

const db = new sqlite3.Database(dbPath);

// Criar tabelas
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      source TEXT,
      content TEXT,
      summary TEXT,
      publication_date TEXT,
      original_url TEXT,
      keywords TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_type ON documents(type);
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_title ON documents(title);
  `);

  db.run(`
    CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(
      title, content, keywords, content=documents, content_rowid=id
    );
  `);
});

module.exports = db;