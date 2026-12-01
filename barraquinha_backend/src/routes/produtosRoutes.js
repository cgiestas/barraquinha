import { Router } from 'express'
import { getDb } from '../database.js'
import { autenticarArtesao } from '../middleware/auth.js'

const router = Router()

router.post('/', autenticarArtesao, async (req, res) => {
  const { name, description, category, price, tag, imageUrl } = req.body

  if (!name || !price) {
    return res.status(400).json({ erro: 'Nome e preço da peça são obrigatórios.' })
  }

  const db = await getDb()
  const id = `peca-${Date.now()}`

  await db.run(
    `INSERT INTO produtos (id, artesao_id, name, description, category, price, tag, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      req.artesaoId,
      name.trim(),
      (description || '').trim(),
      (category || 'Artesanato').trim(),
      price.trim(),
      (tag || '').trim(),
      imageUrl || null,
    ],
  )

  return res.status(201).json({
    id,
    name: name.trim(),
    description: (description || '').trim(),
    category: (category || 'Artesanato').trim(),
    price: price.trim(),
    tag: (tag || '').trim(),
    imageUrl: imageUrl || undefined,
  })
})

router.put('/:id', autenticarArtesao, async (req, res) => {
  const db = await getDb()
  const existente = await db.get('SELECT * FROM produtos WHERE id = ?', [req.params.id])

  if (!existente) {
    return res.status(404).json({ erro: 'Peça não encontrada.' })
  }

  if (existente.artesao_id !== req.artesaoId) {
    return res.status(403).json({ erro: 'Você não tem permissão para editar esta peça.' })
  }

  const { name, description, category, price, tag, imageUrl } = req.body

  await db.run(
    `UPDATE produtos SET
      name = ?,
      description = ?,
      category = ?,
      price = ?,
      tag = ?,
      image_url = ?
     WHERE id = ?`,
    [
      name ?? existente.name,
      description ?? existente.description,
      category ?? existente.category,
      price ?? existente.price,
      tag ?? existente.tag,
      imageUrl !== undefined ? imageUrl : existente.image_url,
      req.params.id,
    ],
  )

  const atualizado = await db.get('SELECT * FROM produtos WHERE id = ?', [req.params.id])

  return res.json({
    id: atualizado.id,
    name: atualizado.name,
    description: atualizado.description || '',
    category: atualizado.category,
    price: atualizado.price,
    tag: atualizado.tag || '',
    imageUrl: atualizado.image_url || undefined,
  })
})

router.delete('/:id', autenticarArtesao, async (req, res) => {
  const db = await getDb()
  const existente = await db.get('SELECT * FROM produtos WHERE id = ?', [req.params.id])

  if (!existente) {
    return res.status(404).json({ erro: 'Peça não encontrada.' })
  }

  if (existente.artesao_id !== req.artesaoId) {
    return res.status(403).json({ erro: 'Você não tem permissão para remover esta peça.' })
  }

  await db.run('DELETE FROM produtos WHERE id = ?', [req.params.id])
  await db.run(
    'UPDATE artesaos SET tema_produto_id = NULL WHERE id = ? AND tema_produto_id = ?',
    [req.artesaoId, req.params.id],
  )

  return res.status(204).send()
})

export default router