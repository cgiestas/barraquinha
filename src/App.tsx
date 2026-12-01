import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import produtosImg from './assets/produtos-artesanais.png'
import { CadastroPage } from './pages/CadastroPage'
import { ConfiguracoesPage } from './pages/ConfiguracoesPage'
import { FeirinhaHomePage } from './pages/FeirinhaHomePage'
import { LoginPage } from './pages/LoginPage'
import { VitrinePage } from './pages/VitrinePage'
import type { Artesao, ConfigBarraquinha, Produto } from './types/barraquinha'
import { aplicarTema, limparTemaMaterialYou } from './utils/materialTheme'

const STORAGE_ARTESAOS = 'barraquinha_artesaos_v1'
const STORAGE_LOGADO_ID = 'barraquinha_logado_id_v1'
const STORAGE_DARK_MODE = 'barraquinha_dark_mode_v1'

const ARTESAOS_INICIAIS: Artesao[] = [
  {
    id: 'marina-faz',
    nome: 'Marina Silva',
    email: 'marina@barraquinha.local',
    senha: '123',
    config: {
      nomeMarca: 'Marina Faz',
      subtitulo: 'Cerâmica, fibras & coisas feitas devagar.',
      bio: 'Transformo barro, linha e afeto em objetos para acompanhar os pequenos rituais da sua casa. Cada peça é única e leva um pouquinho da natureza comigo.',
      estado: 'PR',
      cidade: 'Curitiba',
      corToldo: '#e6653e',
      redes: {
        instagram: 'marinafaz',
        facebook: 'marinafaz',
        tiktok: 'marinafaz',
        whatsapp: '41999999999',
      },
      feiraAtiva: true,
      feiraNome: 'Feira do Largo',
      feiraDias: 'Sábado e domingo · 18 e 19 de maio',
      feiraHorario: '9h às 17h',
      feiraLocal: 'Largo da Ordem · Box 42',
      temaProdutoId: 'caneca-areia',
    },
    products: [
      { id: 'caneca-areia', name: 'Caneca Areia', category: 'Cerâmica', price: 'R$ 68', position: '0% 0%', col: 0, row: 0, tag: 'Mais amado' },
      { id: 'painel-aurora', name: 'Painel Aurora', category: 'Macramê', price: 'R$ 145', position: '100% 0%', col: 1, row: 0, tag: 'Peça única' },
      { id: 'vaso-jardim', name: 'Vaso Jardim', category: 'Cerâmica', price: 'R$ 120', position: '0% 100%', col: 0, row: 1, tag: 'Novo' },
      { id: 'cesto-colheita', name: 'Cesto Colheita', category: 'Fibras', price: 'R$ 98', position: '100% 100%', col: 1, row: 1, tag: '' },
    ],
  },
  {
    id: 'atelie-do-vale',
    nome: 'Rafael Costa',
    email: 'rafael@barraquinha.local',
    senha: '123',
    config: {
      nomeMarca: 'Ateliê do Vale',
      subtitulo: 'Talhas em madeira de demolição e aromas botânicos.',
      bio: 'Resgato madeiras reaproveitadas e preparo peças de cozinha e jardim com acabamento natural de cera de abelha.',
      estado: 'MG',
      cidade: 'Nova Era',
      corToldo: '#3e9864',
      redes: {
        instagram: 'ateliedovale',
        facebook: '',
        tiktok: '',
        whatsapp: '31988888888',
      },
      feiraAtiva: true,
      feiraNome: 'Feira da Praça Central',
      feiraDias: 'Sábado · 9h às 14h',
      feiraHorario: '9h às 14h',
      feiraLocal: 'Praça da Matriz · Barraca 11',
      temaProdutoId: null,
    },
    products: [
      { id: 'tabua-ipe', name: 'Tábua Ipê Rústica', category: 'Madeira', price: 'R$ 110', position: '0% 0%', col: 0, row: 0, tag: 'Peça única' },
    ],
  },
]

interface VitrineRouteWrapperProps {
  artesaos: Artesao[]
  usuarioLogado: Artesao | null
  onLogout: () => void
  onAddProduct: (artesaoId: string, novo: Produto) => void
  onEditProduct: (artesaoId: string, produtoAtualizado: Produto) => void
  onRemoveProduct: (artesaoId: string, produtoId: string) => void
  favorites: string[]
  onToggleFavorite: (id: string) => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

function VitrineRouteWrapper({
  artesaos,
  usuarioLogado,
  onLogout,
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

  if (!artesao) {
    return <Navigate to="/" replace />
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark-mode' : ''} ${hasDynamicTheme ? 'theme-dynamic' : ''}`}>
      <VitrinePage
        artesao={artesao}
        usuarioLogado={usuarioLogado}
        onLogout={onLogout}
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
  const [artesaos, setArtesaos] = useState<Artesao[]>(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_ARTESAOS)
      if (salvo) {
        const parsed = JSON.parse(salvo) as Artesao[]
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {
      // ignora erro de leitura
    }
    return ARTESAOS_INICIAIS
  })

  const [usuarioLogadoId, setUsuarioLogadoId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_LOGADO_ID)
  })

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_DARK_MODE) === 'true'
  })

  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ARTESAOS, JSON.stringify(artesaos))
    } catch {
      // ignora erro de armazenamento
    }
  }, [artesaos])

  useEffect(() => {
    if (usuarioLogadoId) {
      localStorage.setItem(STORAGE_LOGADO_ID, usuarioLogadoId)
    } else {
      localStorage.removeItem(STORAGE_LOGADO_ID)
    }
  }, [usuarioLogadoId])

  useEffect(() => {
    localStorage.setItem(STORAGE_DARK_MODE, String(darkMode))
  }, [darkMode])

  const usuarioLogado = artesaos.find((a) => a.id === usuarioLogadoId) ?? null

  const handleCadastrar = (dados: {
    nome: string
    email: string
    senha: string
    nomeMarca: string
    estado: string
    cidade: string
  }): Artesao => {
    const novoArtesao: Artesao = {
      id: `barraquinha-${Date.now()}`,
      nome: dados.nome,
      email: dados.email,
      senha: dados.senha,
      config: {
        nomeMarca: dados.nomeMarca,
        subtitulo: 'Feito à mão com carinho e dedicação.',
        bio: `Olá! Eu sou ${dados.nome}. Bem-vindo(a) à ${dados.nomeMarca}, um espaço dedicado ao artesanato autoral.`,
        estado: dados.estado,
        cidade: dados.cidade,
        corToldo: '#e6653e',
        redes: {
          instagram: '',
          facebook: '',
          tiktok: '',
          whatsapp: '',
        },
        feiraAtiva: false,
        feiraNome: '',
        feiraDias: '',
        feiraHorario: '',
        feiraLocal: '',
        temaProdutoId: null,
      },
      products: [],
    }

    setArtesaos((prev) => [...prev, novoArtesao])
    setUsuarioLogadoId(novoArtesao.id)
    return novoArtesao
  }

  const handleLogin = (email: string, senha: string): Artesao | null => {
    const encontrado = artesaos.find(
      (a) => a.email.toLocaleLowerCase() === email.toLocaleLowerCase() && a.senha === senha,
    )
    if (!encontrado) return null
    setUsuarioLogadoId(encontrado.id)
    return encontrado
  }

  const handleLogout = () => {
    setUsuarioLogadoId(null)
  }

  const handleChangeConfig = (artesaoId: string, novaConfig: ConfigBarraquinha) => {
    setArtesaos((prev) => prev.map((a) => (a.id === artesaoId ? { ...a, config: novaConfig } : a)))
  }

  const handleAddProduct = (artesaoId: string, novo: Produto) => {
    setArtesaos((prev) =>
      prev.map((a) => (a.id === artesaoId ? { ...a, products: [...a.products, novo] } : a)),
    )
  }

  const handleEditProduct = (artesaoId: string, produtoAtualizado: Produto) => {
    setArtesaos((prev) =>
      prev.map((a) =>
        a.id === artesaoId
          ? {
              ...a,
              products: a.products.map((p) => (p.id === produtoAtualizado.id ? produtoAtualizado : p)),
            }
          : a,
      ),
    )
  }

  const handleRemoveProduct = (artesaoId: string, produtoId: string) => {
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
              usuarioLogado={usuarioLogado}
              onLogout={handleLogout}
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