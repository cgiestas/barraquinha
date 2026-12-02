import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarraquinhaSvg } from '../components/BarraquinhaSvg'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import type { Artesao } from '../types/barraquinha'

interface FeirinhaHomePageProps {
  artesaos: Artesao[]
  usuarioLogado: Artesao | null
  onLogout: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

const ITENS_POR_PAGINA = 6

export function FeirinhaHomePage({
  artesaos,
  usuarioLogado,
  onLogout,
  darkMode,
  onToggleDarkMode,
}: FeirinhaHomePageProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [busca, setBusca] = useState('')
  const [paginaAtual, setPaginaAtual] = useState(1)

  const artesaosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase()
    if (!termo) return artesaos

    return artesaos.filter((art) => {
      const bateNome = art.config.nomeMarca.toLocaleLowerCase().includes(termo)
      const bateCidade = `${art.config.cidade} ${art.config.estado}`.toLocaleLowerCase().includes(termo)
      const bateProduto = art.products.some(
        (p) =>
          p.name.toLocaleLowerCase().includes(termo) ||
          p.category.toLocaleLowerCase().includes(termo),
      )
      return bateNome || bateCidade || bateProduto
    })
  }, [artesaos, busca])

  const totalPaginas = Math.max(1, Math.ceil(artesaosFiltrados.length / ITENS_POR_PAGINA))
  const paginaSegura = Math.min(paginaAtual, totalPaginas)

  const artesaosDaPagina = useMemo(() => {
    const inicio = (paginaSegura - 1) * ITENS_POR_PAGINA
    return artesaosFiltrados.slice(inicio, inicio + ITENS_POR_PAGINA)
  }, [artesaosFiltrados, paginaSegura])

  const ladoEsquerdo = artesaosDaPagina.slice(0, 3)
  const ladoDireito = artesaosDaPagina.slice(3, 6)

  return (
    <div className="min-h-screen">
      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        usuario={usuarioLogado}
        onLogout={onLogout}
        hasDynamicTheme={false}
      />

      <header className="sticky top-0 z-30 border-b border-current/10 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-10">
          <button className="icon-button shrink-0" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
            <Icon name="menu" size={23} />
          </button>

          <Link to="/" className="font-display hidden text-[26px] tracking-[-.03em] sm:block">
            Barraquinha<span className="text-[#e6653e]">.</span>
          </Link>

          <label className="search-box">
            <Icon name="search" size={18} />
            <input
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                setPaginaAtual(1)
              }}
              placeholder="Buscar artesão ou peça..."
              aria-label="Buscar na feirinha"
            />
            {busca && (
              <button type="button" onClick={() => setBusca('')} aria-label="Limpar busca">
                <Icon name="close" size={17} />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="shrink-0 rounded-full border border-current/15 px-3 py-2 text-xs font-bold"
          >
            {darkMode ? 'Claro' : 'Escuro'}
          </button>

          {usuarioLogado ? (
            <Link
              to={`/barraquinha/${usuarioLogado.id}`}
              className="shrink-0 rounded-full bg-[#e6653e] px-3.5 py-2 text-xs font-bold text-white transition hover:opacity-90 md:px-5 md:py-3 md:text-sm"
            >
              <span className="sm:hidden">Minha loja</span>
              <span className="hidden sm:inline">Minha barraquinha</span>
            </Link>
          ) : (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Link
                to="/login"
                className="rounded-full border border-current/20 px-3 py-2 text-xs font-bold transition hover:border-[#e6653e] md:px-4 md:py-2.5 md:text-sm"
              >
                Entrar
              </Link>
              <Link
                to="/cadastro"
                className="rounded-full bg-[#24382c] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#e6653e] md:px-5 md:py-3 md:text-sm"
              >
                <span className="sm:hidden">Criar</span>
                <span className="hidden sm:inline">Quero minha barraquinha</span>
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Feira online de artesanato</p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Passeie pelas <em>barraquinhas</em>
          </h1>
          <p className="mt-3 text-sm opacity-75 sm:text-base">
            Conheça artesãos independentes, explore peças feitas à mão e visite cada barraca para conversar direto com quem faz.
          </p>
        </div>

        {artesaosDaPagina.length > 0 ? (
          <div className="relative mt-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1/2 hidden w-20 -translate-x-1/2 rounded-full border-x border-dashed border-current/15 bg-current/[0.02] lg:block"
            />

            <div className="grid gap-10 lg:grid-cols-2 lg:gap-28">
              <div className="flex flex-col gap-10">
                {ladoEsquerdo.map((artesao) => (
                  <Link
                    key={artesao.id}
                    to={`/barraquinha/${artesao.id}`}
                    className="block rounded-3xl p-3 transition hover:bg-current/[0.03]"
                  >
                    <BarraquinhaSvg artesao={artesao} lado="esquerda" />
                  </Link>
                ))}
              </div>

              <div className="flex flex-col gap-10 lg:mt-12">
                {ladoDireito.map((artesao) => (
                  <Link
                    key={artesao.id}
                    to={`/barraquinha/${artesao.id}`}
                    className="block rounded-3xl p-3 transition hover:bg-current/[0.03]"
                  >
                    <BarraquinhaSvg artesao={artesao} lado="direita" />
                  </Link>
                ))}
              </div>
            </div>

            {totalPaginas > 1 && (
              <div className="mt-14 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={paginaSegura <= 1}
                  onClick={() => setPaginaAtual((p) => Math.max(1, p - 1))}
                  className="rounded-full border border-current/20 px-4 py-2 text-xs font-bold disabled:opacity-40"
                >
                  ← Fileira anterior
                </button>

                <span className="text-xs font-bold opacity-75">
                  Fileira {paginaSegura} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={paginaSegura >= totalPaginas}
                  onClick={() => setPaginaAtual((p) => Math.min(totalPaginas, p + 1))}
                  className="rounded-full border border-current/20 px-4 py-2 text-xs font-bold disabled:opacity-40"
                >
                  Próxima fileira →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-state mt-12">
            <span><Icon name="search" size={26} /></span>
            <h3>Nenhuma barraquinha encontrada</h3>
            <p>Tente buscar por outro nome, cidade ou tipo de artesanato.</p>
            <button type="button" onClick={() => setBusca('')}>
              Mostrar todas as barraquinhas
            </button>
          </div>
        )}
      </main>

      <footer className="mt-16">
        <span className="font-display">
          Barraquinha<span className="text-[#e6653e]">.</span>
        </span>
        <p>Pequenos negócios. Grandes histórias.</p>
        <p>© 2026 · Feito no Brasil</p>
      </footer>
    </div>
  )
}