import type { Artesao, ConfigBarraquinha, Produto } from '../types/barraquinha'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

function getToken(): string | null {
  return localStorage.getItem('barraquinha_token_v1')
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    let mensagem = 'Erro ao comunicar com o servidor.'
    try {
      const data = await response.json()
      if (data?.erro) mensagem = data.erro
    } catch {
      // ignora erro de parse
    }
    throw new Error(mensagem)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const api = {
  // Autenticação
  cadastrar(dados: {
    nome: string
    email: string
    senha: string
    nomeMarca: string
    estado: string
    cidade: string
  }) {
    return request<{ token: string; artesao: Artesao }>('/auth/cadastro', {
      method: 'POST',
      body: JSON.stringify(dados),
    })
  },

  login(email: string, senha: string) {
    return request<{ token: string; artesao: Artesao }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    })
  },

  // Artesãos / Barraquinhas
  listarArtesaos() {
    return request<Artesao[]>('/artesaos')
  },

  atualizarConfig(artesaoId: string, config: ConfigBarraquinha) {
    return request<Artesao>(`/artesaos/${artesaoId}`, {
      method: 'PUT',
      body: JSON.stringify(config),
    })
  },

  // Produtos
  adicionarProduto(produto: Omit<Produto, 'id'>) {
    return request<Produto>('/produtos', {
      method: 'POST',
      body: JSON.stringify(produto),
    })
  },

  editarProduto(produto: Produto) {
    return request<Produto>(`/produtos/${produto.id}`, {
      method: 'PUT',
      body: JSON.stringify(produto),
    })
  },

  removerProduto(produtoId: string) {
    return request<void>(`/produtos/${produtoId}`, {
      method: 'DELETE',
    })
  },

  // Upload real de imagem para /uploads
  async uploadImagem(arquivo: File): Promise<string> {
    const formData = new FormData()
    formData.append('imagem', arquivo)

    const res = await request<{ url: string }>('/upload', {
      method: 'POST',
      body: formData,
    })

    return res.url
  },
}