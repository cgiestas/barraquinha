import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import produtosImg from './assets/produtos-artesanais.png'
import { CadastroPage } from './pages/CadastroPage'
import { ConfiguracoesPage } from './pages/ConfiguracoesPage'
import { FeirinhaHomePage } from './pages/FeirinhaHomePage'
import { LoginPage } from './pages/LoginPage'
import { VitrinePage } from './pages/VitrinePage'
import { api } from './services/api'
import type { Artesao, ConfigBarraquinha, Produto } from './types/barraquinha'
import { aplicarTema, limparTemaMaterialYou } from './utils/materialTheme'

const STORAGE_TOKEN = 'barraquinha_token_v1'
const STORAGE_LOGADO_ID = 'barraquinha_logado_id_v1'
const STORAGE_DARK_MODE = 'barraquinha_dark_mode_v1'

interface VitrineRouteWrapperProps {
  artesaos: Artesao[]
  carregando: boolean
  usuarioLogado: Artesao | null
  onLogout: () => void
  onUpdateConfig: (artesaoId: string, novaConfig: ConfigBarraquinha) => Promise<void>
  onAddProduct: (artesaoId: string, novo: Omit<Produto, 'id'>) => Promise<void>
  onEditProduct: (artesaoId: string, produtoAtualizado: Produto) => Promise<void>
  onRemoveProduct: (artesaoId: string, produtoId: string) => Promise<void>
  favorites: string[]
  onToggleFavorite: (id: string) => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

function VitrineRouteWrapper({
  artesaos,
  carregando,
  usuarioLogado,
  onLogout,
  onUpdateConfig,
  onAddProduct,
  onEditProduct,
  onRemoveProduct,
  favorites,
  onToggleFavorite,
  darkMode,
  onToggleDarkMode,
}: VitrineRouteWrapperProps) {
  const { id } = useParams()
  const artesao = artesaos.find((a) => a.id === id) ?? artesaos[0]
  const hasDynamicTheme = Boolean(artesao?.config.temaProdutoId)

  useEffect(() => {
    if (!artesao) return

    if (!artesao.config.temaProdutoId) {
      limparTemaMaterialYou()
      return
    }

    const chosen = artesao.products.find((p) => p.id === artesao.config.temaProdutoId)
    if (!chosen) {
      limparTemaMaterialYou()
      return
    }

    let cancelled = false

    const aplicar = async () => {
      if (chosen.imageUrl) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = chosen.imageUrl
        await img.decode()
        if (cancelled) return
        await aplicarTema(img, darkMode)
        return
      }

      const img = new Image()
      img.src = produtosImg
      await img.decode()
      if (cancelled) return

      const halfW = img.naturalWidth / 2
      const halfH = img.naturalHeight / 2
      const canvas = document.createElement('canvas')
      canvas.width = halfW
      canvas.height = halfH

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const col = chosen.col ?? 0
      const row = chosen.row ?? 0
      ctx.drawImage(img, col * halfW, row * halfH, halfW, halfH, 0, 0, halfW, halfH)
      await aplicarTema(canvas, darkMode)
    }

    aplicar()

    return () => {
      cancelled = true
      limparTemaMaterialYou()
    }
  }, [artesao, darkMode])

  if (carregando && !artesao) {
    return (
      <div className={`grid min-h-screen place-items-center ${darkMode ? 'dark-mode' : ''}`}>
        <p className="font-display text-xl">Carregando barraquinha...</p>
      </div>
    )
  }

  if (!artesao) {
    return <Navigate to="/" replace />
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark-mode' : ''} ${hasDynamicTheme ? 'theme-dynamic' : ''}`}>
      <VitrinePage
        artesao={artesao}
        usuarioLogado={usuarioLogado}
        onLogout={onLogout}
        onUpdateConfig={onUpdateConfig}
        onAddProduct={onAddProduct}
        onEditProduct={onEditProduct}
        onRemoveProduct={onRemoveProduct}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        hasDynamicTheme={hasDynamicTheme}
      />
    </div>
  )
}

export default function App() {
  const [artesaos, setArtesaos] = useState<Artesao[]>([])
  const [carregando, setCarregando] = useState(true)

  const [usuarioLogadoId, setUsuarioLogadoId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_LOGADO_ID)
  })

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_DARK_MODE) === 'true'
  })

  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    api
      .listarArtesaos()
      .then((lista) => setArtesaos(lista))
      .catch((err) => console.error('Erro ao buscar artesãos:', err))
      .finally(() => setCarregando(false))
  }, [])

  useEffect(() => {
    if (usuarioLogadoId) {
      localStorage.setItem(STORAGE_LOGADO_ID, usuarioLogadoId)
    } else {
      localStorage.removeItem(STORAGE_LOGADO_ID)
      localStorage.removeItem(STORAGE_TOKEN)
    }
  }, [usuarioLogadoId])

  useEffect(() => {
    localStorage.setItem(STORAGE_DARK_MODE, String(darkMode))
  }, [darkMode])

  const usuarioLogado = artesaos.find((a) => a.id === usuarioLogadoId) ?? null

  const handleCadastrar = async (dados: {
    nome: string
    email: string
    senha: string
    nomeMarca: string
    estado: string
    cidade: string
  }): Promise<Artesao> => {
    const { token, artesao } = await api.cadastrar(dados)
    localStorage.setItem(STORAGE_TOKEN, token)
    setArtesaos((prev) => [...prev, artesao])
    setUsuarioLogadoId(artesao.id)
    return artesao
  }

  const handleLogin = async (email: string, senha: string): Promise<Artesao> => {
    const { token, artesao } = await api.login(email, senha)
    localStorage.setItem(STORAGE_TOKEN, token)
    setArtesaos((prev) =>
      prev.some((a) => a.id === artesao.id)
        ? prev.map((a) => (a.id === artesao.id ? artesao : a))
        : [...prev, artesao],
    )
    setUsuarioLogadoId(artesao.id)
    return artesao
  }

  const handleLogout = () => {
    setUsuarioLogadoId(null)
  }

  const handleChangeConfig = async (artesaoId: string, novaConfig: ConfigBarraquinha) => {
    setArtesaos((prev) => prev.map((a) => (a.id === artesaoId ? { ...a, config: novaConfig } : a)))
    try {
      const atualizado = await api.atualizarConfig(artesaoId, novaConfig)
      setArtesaos((prev) => prev.map((a) => (a.id === artesaoId ? atualizado : a)))
    } catch (err) {
      console.error('Erro ao salvar configurações:', err)
    }
  }

  const handleAddProduct = async (artesaoId: string, novo: Omit<Produto, 'id'>) => {
    const criado = await api.adicionarProduto(novo)
    setArtesaos((prev) =>
      prev.map((a) => (a.id === artesaoId ? { ...a, products: [...a.products, criado] } : a)),
    )
  }

  const handleEditProduct = async (artesaoId: string, produtoAtualizado: Produto) => {
    const salvo = await api.editarProduto(produtoAtualizado)
    setArtesaos((prev) =>
      prev.map((a) =>
        a.id === artesaoId
          ? {
              ...a,
              products: a.products.map((p) => (p.id === salvo.id ? salvo : p)),
            }
          : a,
      ),
    )
  }

  const handleRemoveProduct = async (artesaoId: string, produtoId: string) => {
    await api.removerProduto(produtoId)
    setArtesaos((prev) =>
      prev.map((a) => {
        if (a.id !== artesaoId) return a
        const temaLimpo = a.config.temaProdutoId === produtoId ? null : a.config.temaProdutoId
        return {
          ...a,
          config: { ...a.config, temaProdutoId: temaLimpo },
          products: a.products.filter((p) => p.id !== produtoId),
        }
      }),
    )
    setFavorites((prev) => prev.filter((id) => id !== produtoId))
  }

  const hasDynamicThemeConfig = Boolean(usuarioLogado?.config.temaProdutoId)

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <div className={`min-h-screen ${darkMode ? 'dark-mode' : ''}`}>
              <FeirinhaHomePage
                artesaos={artesaos}
                usuarioLogado={usuarioLogado}
                onLogout={handleLogout}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              />
            </div>
          }
        />

        <Route
          path="/barraquinha/:id"
          element={
            <VitrineRouteWrapper
              artesaos={artesaos}
              carregando={carregando}
              usuarioLogado={usuarioLogado}
              onLogout={handleLogout}
              onUpdateConfig={handleChangeConfig}
              onAddProduct={handleAddProduct}
              onEditProduct={handleEditProduct}
              onRemoveProduct={handleRemoveProduct}
              favorites={favorites}
              onToggleFavorite={(id) =>
                setFavorites((current) =>
                  current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
                )
              }
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            />
          }
        />

        <Route
          path="/cadastro"
          element={
            <div className={`min-h-screen ${darkMode ? 'dark-mode' : ''}`}>
              <CadastroPage
                usuarioLogado={usuarioLogado}
                onCadastrar={handleCadastrar}
                onLogout={handleLogout}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              />
            </div>
          }
        />

        <Route
          path="/login"
          element={
            <div className={`min-h-screen ${darkMode ? 'dark-mode' : ''}`}>
              <LoginPage
                usuarioLogado={usuarioLogado}
                onLogin={handleLogin}
                onLogout={handleLogout}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              />
            </div>
          }
        />

        <Route
          path="/configuracoes"
          element={
            usuarioLogado ? (
              <div
                className={`min-h-screen ${darkMode ? 'dark-mode' : ''} ${hasDynamicThemeConfig ? 'theme-dynamic' : ''}`}
              >
                <ConfiguracoesPage
                  artesao={usuarioLogado}
                  onChangeConfig={handleChangeConfig}
                  onLogout={handleLogout}
                  darkMode={darkMode}
                  onToggleDarkMode={() => setDarkMode((prev) => !prev)}
                  hasDynamicTheme={hasDynamicThemeConfig}
                />
              </div>
            ) : (
              <Navigate to="/cadastro" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}