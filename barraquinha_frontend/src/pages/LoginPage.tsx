import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import type { Artesao } from '../types/barraquinha'

interface LoginPageProps {
  usuarioLogado: Artesao | null
  onLogin: (email: string, senha: string) => Promise<Artesao>
  onLogout: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export function LoginPage({
  usuarioLogado,
  onLogin,
  onLogout,
  darkMode,
  onToggleDarkMode,
}: LoginPageProps) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [entrando, setEntrando] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setEntrando(true)

    try {
      const encontrado = await onLogin(email.trim(), senha)
      navigate(`/barraquinha/${encontrado.id}`)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'E-mail ou senha incorretos.')
    } finally {
      setEntrando(false)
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

      <main className="mx-auto max-w-md px-4 pt-14 sm:px-6">
        <div
          className="rounded-3xl border border-current/10 p-7 shadow-sm sm:p-9"
          style={{ backgroundColor: darkMode ? '#1f2622' : '#ffffff' }}
        >
          <p className="eyebrow">Bem-vindo de volta</p>
          <h1 className="font-display text-3xl font-bold">Entrar na minha conta</h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              E-mail
              <input
                required
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setErro('')
                }}
                placeholder="voce@exemplo.com"
                className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Senha
              <input
                required
                type="password"
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value)
                  setErro('')
                }}
                placeholder="Sua senha"
                className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
              />
            </label>

            {erro && <p className="text-xs font-bold text-red-500">{erro}</p>}

            <button
              type="submit"
              disabled={entrando}
              className="w-full rounded-full bg-[#24382c] py-3.5 text-sm font-bold text-white transition hover:bg-[#e6653e] disabled:opacity-50"
            >
              {entrando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs opacity-70">
            Ainda não tem barraquinha?{' '}
            <Link to="/cadastro" className="font-bold text-[#e6653e] underline">
              Criar agora
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}