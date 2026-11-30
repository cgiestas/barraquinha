import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import produtosImg from './assets/produtos-artesanais.png'
import { CadastroPage } from './pages/CadastroPage'
import { ConfiguracoesPage } from './pages/ConfiguracoesPage'
import { VitrinePage } from './pages/VitrinePage'
import type { ConfigBarraquinha, Produto, UsuarioArtesao } from './types/barraquinha'
import { aplicarTema, limparTemaMaterialYou } from './utils/materialTheme'

const PRODUTOS_DEMO: Produto[] = [
  { id: 'caneca-areia', name: 'Caneca Areia', category: 'Cerâmica', price: 'R$ 68', position: '0% 0%', col: 0, row: 0, tag: 'Mais amado' },
  { id: 'painel-aurora', name: 'Painel Aurora', category: 'Macramê', price: 'R$ 145', position: '100% 0%', col: 1, row: 0, tag: 'Peça única' },
  { id: 'vaso-jardim', name: 'Vaso Jardim', category: 'Cerâmica', price: 'R$ 120', position: '0% 100%', col: 0, row: 1, tag: 'Novo' },
  { id: 'cesto-colheita', name: 'Cesto Colheita', category: 'Fibras', price: 'R$ 98', position: '100% 100%', col: 1, row: 1, tag: '' },
]

const CONFIG_DEMO: ConfigBarraquinha = {
  nomeMarca: 'Marina Faz',
  subtitulo: 'Cerâmica, fibras & coisas feitas devagar.',
  bio: 'Transformo barro, linha e afeto em objetos para acompanhar os pequenos rituais da sua casa. Cada peça é única e leva um pouquinho da natureza comigo.',
  estado: 'PR',
  cidade: 'Curitiba',
  feiraAtiva: true,
  feiraNome: 'Feira do Largo',
  feiraDias: 'Sábado e domingo · 18 e 19 de maio',
  feiraHorario: '9h às 17h',
  feiraLocal: 'Largo da Ordem · Box 42',
  temaProdutoId: 'caneca-areia',
}

export default function App() {
  const [usuario, setUsuario] = useState<UsuarioArtesao | null>(null)
  const [config, setConfig] = useState<ConfigBarraquinha>(CONFIG_DEMO)
  const [products, setProducts] = useState<Produto[]>(PRODUTOS_DEMO)
  const [favorites, setFavorites] = useState<string[]>([])
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    if (!config.temaProdutoId) {
      limparTemaMaterialYou()
      return
    }

    const chosen = products.find((p) => p.id === config.temaProdutoId)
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
    }
  }, [config.temaProdutoId, darkMode, products])

  const handleCadastrar = (dados: { nome: string; email: string; nomeMarca: string; estado: string; cidade: string }) => {
    setUsuario({ nome: dados.nome, email: dados.email })
    setProducts([])
    setFavorites([])
    setConfig({
      nomeMarca: dados.nomeMarca,
      subtitulo: 'Feito à mão com carinho e dedicação.',
      bio: `Olá! Eu sou ${dados.nome}. Bem-vindo(a) à ${dados.nomeMarca}, um espaço dedicado ao artesanato autoral.`,
      estado: dados.estado,
      cidade: dados.cidade,
      feiraAtiva: false,
      feiraNome: '',
      feiraDias: '',
      feiraHorario: '',
      feiraLocal: '',
      temaProdutoId: null,
    })
  }

  const handleLogout = () => {
    setUsuario(null)
    setProducts(PRODUTOS_DEMO)
    setConfig(CONFIG_DEMO)
    setFavorites([])
  }

  const handleRemoveProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id))
    setFavorites((prev) => prev.filter((item) => item !== id))
    if (config.temaProdutoId === id) {
      setConfig((prev) => ({ ...prev, temaProdutoId: null }))
    }
  }

  const hasDynamicTheme = Boolean(config.temaProdutoId)

  return (
    <BrowserRouter>
      <div className={`min-h-screen ${hasDynamicTheme ? 'theme-dynamic' : ''}`}>
        <Routes>
          <Route
            path="/"
            element={
              <VitrinePage
                config={config}
                products={products}
                onAddProduct={(novo) => setProducts((prev) => [...prev, novo])}
                onRemoveProduct={handleRemoveProduct}
                favorites={favorites}
                onToggleFavorite={(id) =>
                  setFavorites((current) =>
                    current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
                  )
                }
                usuario={usuario}
                onLogout={handleLogout}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode((prev) => !prev)}
                hasDynamicTheme={hasDynamicTheme}
              />
            }
          />

          <Route
            path="/cadastro"
            element={
              <CadastroPage
                usuario={usuario}
                onCadastrar={handleCadastrar}
                onLogout={handleLogout}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode((prev) => !prev)}
                hasDynamicTheme={hasDynamicTheme}
              />
            }
          />

          <Route
            path="/configuracoes"
            element={
              usuario ? (
                <ConfiguracoesPage
                  config={config}
                  onChangeConfig={setConfig}
                  products={products}
                  usuario={usuario}
                  onLogout={handleLogout}
                  darkMode={darkMode}
                  onToggleDarkMode={() => setDarkMode((prev) => !prev)}
                  hasDynamicTheme={hasDynamicTheme}
                />
              ) : (
                <Navigate to="/cadastro" replace />
              )
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  )
}