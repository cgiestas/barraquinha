import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { getDb } from './database.js'
import { autenticarArtesao } from './middleware/auth.js'
import authRoutes from './routes/authRoutes.js'
import artesaosRoutes from './routes/artesaosRoutes.js'
import produtosRoutes from './routes/produtosRoutes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.join(__dirname, '..', 'uploads')
fs.mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg'
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB por foto
})

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(uploadsDir))

// Rota de upload de fotos (avatar do artesão ou foto de produto)
app.post('/api/upload', autenticarArtesao, upload.single('imagem'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ erro: 'Nenhuma imagem enviada.' })
  }
  const urlCompleta = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
  return res.status(201).json({ url: urlCompleta })
})

app.use('/api/auth', authRoutes)
app.use('/api/artesaos', artesaosRoutes)
app.use('/api/produtos', produtosRoutes)

async function popularBancoInicial() {
  const db = await getDb()
  const total = await db.get('SELECT COUNT(*) as count FROM artesaos')
  if (total.count > 0) return

  const senhaDemo = await bcrypt.hash('123456', 10)

  await db.run(
    `INSERT INTO artesaos (
      id, nome, email, senha_hash, nome_marca, subtitulo, bio, estado, cidade,
      cor_toldo, instagram, facebook, tiktok, whatsapp,
      feira_ativa, feira_nome, feira_dias, feira_horario, feira_local
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'marina-faz',
      'Marina Silva',
      'marina@barraquinha.local',
      senhaDemo,
      'Marina Faz',
      'Cerâmica, fibras & coisas feitas devagar.',
      'Transformo barro, linha e afeto em objetos para acompanhar os pequenos rituais da sua casa. Cada peça é única e leva um pouquinho da natureza comigo.',
      'PR',
      'Curitiba',
      '#e6653e',
      'marinafaz',
      'marinafaz',
      'marinafaz',
      '41999999999',
      1,
      'Feira do Largo',
      'Sábado e domingo · 18 e 19 de maio',
      '9h às 17h',
      'Largo da Ordem · Box 42',
    ],
  )

  await db.run(
    `INSERT INTO artesaos (
      id, nome, email, senha_hash, nome_marca, subtitulo, bio, estado, cidade,
      cor_toldo, instagram, whatsapp,
      feira_ativa, feira_nome, feira_dias, feira_horario, feira_local
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'atelie-do-vale',
      'Rafael Costa',
      'rafael@barraquinha.local',
      senhaDemo,
      'Ateliê do Vale',
      'Talhas em madeira de demolição e aromas botânicos.',
      'Resgato madeiras reaproveitadas e preparo peças de cozinha e jardim com acabamento natural de cera de abelha.',
      'MG',
      'Nova Era',
      '#3e9864',
      'ateliedovale',
      '31988888888',
      1,
      'Feira da Praça Central',
      'Sábado · 9h às 14h',
      '9h às 14h',
      'Praça da Matriz · Barraca 11',
    ],
  )
}

popularBancoInicial().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor Barraquinha rodando em http://localhost:${PORT}`)
  })
})