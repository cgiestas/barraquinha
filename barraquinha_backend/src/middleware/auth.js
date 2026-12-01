import jwt from 'jsonwebtoken'

export const JWT_SECRET = process.env.JWT_SECRET || 'barraquinha-pi2-2026-segredo'

export function autenticarArtesao(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token de autenticação não fornecido.' })
  }

  const token = authHeader.slice(7)

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.artesaoId = payload.id
    next()
  } catch {
    return res.status(401).json({ erro: 'Sessão inválida ou expirada.' })
  }
}