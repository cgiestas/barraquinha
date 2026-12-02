import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CidadeEstadoSelect } from '../components/CidadeEstadoSelect'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import type { Artesao } from '../types/barraquinha'

interface CadastroPageProps {
  usuarioLogado: Artesao | null
  onCadastrar: (dados: {
    nome: string
    email: string
    senha: string
    nomeMarca: string
    estado: string
    cidade: string
  }) => Promise<Artesao>
  onLogout: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export function CadastroPage({
  usuarioLogado,
  onCadastrar,
  onLogout,
  darkMode,
  onToggleDarkMode,
}: CadastroPageProps) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [nomeMarca, setNomeMarca] = useState('')
  const [estado, setEstado] = useState('')
  const [cidade, setCidade] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nome.trim() || !email.trim() || !nomeMarca.trim() || !estado || !cidade) return

    setErro('')
    setEnviando(true)
    try {
      const novoArtesao = await onCadastrar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        nomeMarca: nomeMarca.trim(),
        estado,
        cidade,
      })

      navigate(`/barraquinha/${novoArtesao.id}`)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao criar barraquinha.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        usuario={usuarioLogado}
        onLogout={onLogout}
        hasDynamicTheme={false}
      />

      <header className="sticky top-0 z-30 border-b border-current/10 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button className="icon-button shrink-0" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
              <Icon name="menu" size={23} />
            </button>
            <Link to="/" className="font-display text-2xl tracking-[-.03em]">
              Barraquinha<span className="text-[#e6653e]">.</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="rounded-full border border-current/15 px-3.5 py-2 text-xs font-bold"
          >
            {darkMode ? 'Claro' : 'Escuro'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-12 sm:px-6">
        <div
          className="rounded-3xl border border-current/10 p-7 shadow-sm sm:p-10"
          style={{ backgroundColor: darkMode ? '#1f2622' : '#ffffff' }}
        >
          <p className="eyebrow">Comece agora</p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Crie sua barraquinha
          </h1>
          <p className="mt-2 text-sm opacity-75">
            Cadastre-se para montar sua vitrine na feirinha, adicionar suas peças e divulgar suas próximas feiras.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Seu nome
              <input
                required
                placeholder="Ex: Marina Silva"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Nome da sua barraquinha / marca
              <input
                required
                placeholder="Ex: Marina Faz"
                value={nomeMarca}
                onChange={(e) => setNomeMarca(e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
              />
            </label>

            <CidadeEstadoSelect
              required
              estado={estado}
              cidade={cidade}
              onChange={(novoEstado, novaCidade) => {
                setEstado(novoEstado)
                setCidade(novaCidade)
              }}
            />

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              E-mail
              <input
                required
                type="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Senha
              <input
                required
                type="password"
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
              />
            </label>

            {erro && <p className="text-xs font-bold text-red-500">{erro}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="mt-2 w-full rounded-full bg-[#24382c] py-3.5 text-sm font-bold text-white transition hover:bg-[#e6653e] disabled:opacity-50"
            >
              {enviando ? 'Criando barraquinha...' : 'Criar minha barraquinha'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs opacity-70">
            Já tem cadastro?{' '}
            <Link to="/login" className="font-bold text-[#e6653e] underline">
              Entrar
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}