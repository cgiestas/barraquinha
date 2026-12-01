import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'barraquinha.db')

let dbInstance = null

export async function getDb() {
  if (dbInstance) return dbInstance

  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  })

  await dbInstance.exec('PRAGMA foreign_keys = ON;')

  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS artesaos (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha_hash TEXT NOT NULL,
      nome_marca TEXT NOT NULL,
      subtitulo TEXT DEFAULT 'Feito à mão com carinho e dedicação.',
      bio TEXT DEFAULT '',
      estado TEXT NOT NULL,
      cidade TEXT NOT NULL,
      avatar_url TEXT,
      cor_toldo TEXT DEFAULT '#e6653e',
      instagram TEXT DEFAULT '',
      facebook TEXT DEFAULT '',
      tiktok TEXT DEFAULT '',
      whatsapp TEXT DEFAULT '',
      feira_ativa INTEGER DEFAULT 0,
      feira_nome TEXT DEFAULT '',
      feira_dias TEXT DEFAULT '',
      feira_horario TEXT DEFAULT '',
      feira_local TEXT DEFAULT '',
      tema_produto_id TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS produtos (
      id TEXT PRIMARY KEY,
      artesao_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT NOT NULL,
      price TEXT NOT NULL,
      tag TEXT DEFAULT '',
      image_url TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artesao_id) REFERENCES artesaos(id) ON DELETE CASCADE
    );
  `)

  return dbInstance
}