import { Router } from 'express'
import { getDb } from '../database.js'
import { autenticarArtesao } from '../middleware/auth.js'
import { formatarArtesao } from './authRoutes.js'

const router = Router()

// Lista todos os artesãos com seus produtos (Feirinha Home + Catálogo Unificado RF04)
router.get('/', async (_req, res) => {
  const db = await getDb()
  const rows = await db.all('SELECT * FROM artesaos ORDER BY criado_em ASC')
  const todosProdutos = await db.all('SELECT * FROM produtos ORDER BY criado_em ASC')

  const lista = rows.map((row) => {
    const prods = todosProdutos.filter((p) => p.artesao_id === row.id)
    return formatarArtesao(row, prods)
  })

  return res.json(lista)
})

// Busca uma barraquinha específica
router.get('/:id', async (req, res) => {
  const db = await getDb()
  const row = await db.get('SELECT * FROM artesaos WHERE id = ?', [req.params.id])
  if (!row) {
    return res.status(404).json({ erro: 'Barraquinha não encontrada.' })
  }

  const prods = await db.all('SELECT * FROM produtos WHERE artesao_id = ? ORDER BY criado_em ASC', [row.id])
  return res.json(formatarArtesao(row, prods))
})

// Atualiza perfil, redes sociais, agenda de feira e paleta de cores (RF01, RF06, RF07)
router.put('/:id', autenticarArtesao, async (req, res) => {
  if (req.artesaoId !== req.params.id) {
    return res.status(403).json({ erro: 'Você só pode editar a sua própria barraquinha.' })
  }

  const db = await getDb()
  const atual = await db.get('SELECT * FROM artesaos WHERE id = ?', [req.params.id])
  if (!atual) {
    return res.status(404).json({ erro: 'Barraquinha não encontrada.' })
  }

  const {
    nomeMarca,
    subtitulo,
    bio,
    estado,
    cidade,
    avatarUrl,
    corToldo,
    redes,
    feiraAtiva,
    feiraNome,
    feiraDias,
    feiraHorario,
    feiraLocal,
    temaProdutoId,
  } = req.body

  await db.run(
    `UPDATE artesaos SET
      nome_marca = ?,
      subtitulo = ?,
      bio = ?,
      estado = ?,
      cidade = ?,
      avatar_url = ?,
      cor_toldo = ?,
      instagram = ?,
      facebook = ?,
      tiktok = ?,
      whatsapp = ?,
      feira_ativa = ?,
      feira_nome = ?,
      feira_dias = ?,
      feira_horario = ?,
      feira_local = ?,
      tema_produto_id = ?
     WHERE id = ?`,
    [
      nomeMarca ?? atual.nome_marca,
      subtitulo ?? atual.subtitulo,
      bio ?? atual.bio,
      estado ?? atual.estado,
      cidade ?? atual.cidade,
      avatarUrl !== undefined ? avatarUrl : atual.avatar_url,
      corToldo ?? atual.cor_toldo,
      redes?.instagram ?? atual.instagram,
      redes?.facebook ?? atual.facebook,
      redes?.tiktok ?? atual.tiktok,
      redes?.whatsapp ?? atual.whatsapp,
      feiraAtiva !== undefined ? (feiraAtiva ? 1 : 0) : atual.feira_ativa,
      feiraNome ?? atual.feira_nome,
      feiraDias ?? atual.feira_dias,
      feiraHorario ?? atual.feira_horario,
      feiraLocal ?? atual.feira_local,
      temaProdutoId !== undefined ? temaProdutoId : atual.tema_produto_id,
      req.params.id,
    ],
  )

  const atualizado = await db.get('SELECT * FROM artesaos WHERE id = ?', [req.params.id])
  const prods = await db.all('SELECT * FROM produtos WHERE artesao_id = ? ORDER BY criado_em ASC', [req.params.id])

  return res.json(formatarArtesao(atualizado, prods))
})

export default router