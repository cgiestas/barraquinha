import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDb } from '../database.js'
import { JWT_SECRET } from '../middleware/auth.js'

const router = Router()

export function formatarArtesao(row, produtos = []) {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    config: {
      nomeMarca: row.nome_marca,
      subtitulo: row.subtitulo,
      bio: row.bio,
      estado: row.estado,
      cidade: row.cidade,
      avatarUrl: row.avatar_url || undefined,
      corToldo: row.cor_toldo || '#e6653e',
      redes: {
        instagram: row.instagram || '',
        facebook: row.facebook || '',
        tiktok: row.tiktok || '',
        whatsapp: row.whatsapp || '',
      },
      feiraAtiva: Boolean(row.feira_ativa),
      feiraNome: row.feira_nome || '',
      feiraDias: row.feira_dias || '',
      feiraHorario: row.feira_horario || '',
      feiraLocal: row.feira_local || '',
      temaProdutoId: row.tema_produto_id || null,
    },
    products: produtos.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      category: p.category,
      price: p.price,
      tag: p.tag || '',
      imageUrl: p.image_url || undefined,
    })),
  }
}

router.post('/cadastro', async (req, res) => {
  const { nome, email, senha, nomeMarca, estado, cidade } = req.body

  if (!nome || !email || !senha || !nomeMarca || !estado || !cidade) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' })
  }

  const db = await getDb()
  const existente = await db.get('SELECT id FROM artesaos WHERE LOWER(email) = LOWER(?)', [email.trim()])
  if (existente) {
    return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' })
  }

  const id = `barraquinha-${Date.now()}`
  const senhaHash = await bcrypt.hash(senha, 10)
  const bioInicial = `Olá! Eu sou ${nome.trim()}. Bem-vindo(a) à ${nomeMarca.trim()}, um espaço dedicado ao artesanato autoral.`

  await db.run(
    `INSERT INTO artesaos (id, nome, email, senha_hash, nome_marca, bio, estado, cidade)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, nome.trim(), email.trim(), senhaHash, nomeMarca.trim(), bioInicial, estado, cidade],
  )

  const novoRow = await db.get('SELECT * FROM artesaos WHERE id = ?', [id])
  const token = jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' })

  return res.status(201).json({
    token,
    artesao: formatarArtesao(novoRow, []),
  })
})

router.post('/login', async (req, res) => {
  const { email, senha } = req.body

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' })
  }

  const db = await getDb()
  const row = await db.get('SELECT * FROM artesaos WHERE LOWER(email) = LOWER(?)', [email.trim()])
  if (!row) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos.' })
  }

  const senhaValida = await bcrypt.compare(senha, row.senha_hash)
  if (!senhaValida) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos.' })
  }

  const produtos = await db.all('SELECT * FROM produtos WHERE artesao_id = ? ORDER BY criado_em ASC', [row.id])
  const token = jwt.sign({ id: row.id }, JWT_SECRET, { expiresIn: '7d' })

  return res.json({
    token,
    artesao: formatarArtesao(row, produtos),
  })
})

export default router