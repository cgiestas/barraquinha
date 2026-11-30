import { useState } from 'react'
import { Link } from 'react-router-dom'
import produtosImg from '../assets/produtos-artesanais.png'
import { CidadeEstadoSelect } from '../components/CidadeEstadoSelect'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import type { ConfigBarraquinha, Produto, UsuarioArtesao } from '../types/barraquinha'

interface ConfiguracoesPageProps {
  config: ConfigBarraquinha
  onChangeConfig: (novaConfig: ConfigBarraquinha) => void
  products: Produto[]
  usuario: UsuarioArtesao | null
  onLogout: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
  hasDynamicTheme: boolean
}

export function ConfiguracoesPage({
  config,
  onChangeConfig,
  products,
  usuario,
  onLogout,
  darkMode,
  onToggleDarkMode,
  hasDynamicTheme,
}: ConfiguracoesPageProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen pb-16">
      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        usuario={usuario}
        onLogout={onLogout}
        hasDynamicTheme={hasDynamicTheme}
      />

      <header className="sticky top-0 z-30 border-b border-current/10 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button className="icon-button shrink-0" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
              <Icon name="menu" size={23} />
            </button>
            <Link to="/" className="font-display text-2xl tracking-[-.03em]">
              Barraquinha<span style={{ color: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#e6653e' }}>.</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="rounded-full border border-current/15 px-3.5 py-2 text-xs font-bold"
            >
              {darkMode ? 'Modo claro' : 'Modo escuro'}
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
              }}
            >
              Ver minha vitrine
              <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 pt-10 sm:px-6">
        <div>
          <p className="eyebrow">Painel do Artesão</p>
          <h1 className="font-display text-4xl font-bold tracking-tight">Configurar minha barraquinha</h1>
          <p className="mt-2 text-sm opacity-75">
            Edite as informações do seu perfil, sua agenda de feiras e a paleta de cores da página.
          </p>
        </div>

        {/* 1. Perfil da Barraquinha */}
        <section
          className="rounded-3xl border border-current/10 p-6 sm:p-8"
          style={{
            backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-surface-container)' : '#ffffff',
          }}
        >
          <h2 className="font-display text-2xl font-bold">Perfil da vitrine</h2>
          <div className="mt-5 space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Nome da marca ou artesão
              <input
                value={config.nomeMarca}
                onChange={(e) => onChangeConfig({ ...config, nomeMarca: e.target.value })}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <CidadeEstadoSelect
              estado={config.estado}
              cidade={config.cidade}
              onChange={(novoEstado, novaCidade) =>
                onChangeConfig({ ...config, estado: novoEstado, cidade: novaCidade })
              }
            />

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Subtítulo
              <input
                value={config.subtitulo}
                onChange={(e) => onChangeConfig({ ...config, subtitulo: e.target.value })}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Sobre seu trabalho (Bio)
              <textarea
                rows={3}
                value={config.bio}
                onChange={(e) => onChangeConfig({ ...config, bio: e.target.value })}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>
          </div>
        </section>

        {/* 2. Próxima Feira */}
        <section
          className="rounded-3xl border border-current/10 p-6 sm:p-8"
          style={{
            backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-surface-container)' : '#ffffff',
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Agenda de Feira</h2>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={config.feiraAtiva}
                onChange={(e) => onChangeConfig({ ...config, feiraAtiva: e.target.checked })}
              />
              Exibir card na vitrine
            </label>
          </div>

          {config.feiraAtiva && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Nome do evento / feira
                <input
                  value={config.feiraNome}
                  onChange={(e) => onChangeConfig({ ...config, feiraNome: e.target.value })}
                  className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Dias e data
                <input
                  value={config.feiraDias}
                  onChange={(e) => onChangeConfig({ ...config, feiraDias: e.target.value })}
                  className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Horário
                <input
                  value={config.feiraHorario}
                  onChange={(e) => onChangeConfig({ ...config, feiraHorario: e.target.value })}
                  className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Local / Box
                <input
                  value={config.feiraLocal}
                  onChange={(e) => onChangeConfig({ ...config, feiraLocal: e.target.value })}
                  className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
                />
              </label>
            </div>
          )}
        </section>

        {/* 3. Paleta de cores baseada nas peças cadastradas */}
        <section
          className="rounded-3xl border border-current/10 p-6 sm:p-8"
          style={{
            backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-surface-container)' : '#ffffff',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold">Paleta de cores da vitrine</h2>
              <p className="mt-1 text-sm opacity-75">
                Escolha uma peça da sua vitrine para harmonizar automaticamente as cores da sua página.
              </p>
            </div>
            {config.temaProdutoId && (
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, temaProdutoId: null })}
                className="rounded-full border border-current/20 px-4 py-1.5 text-xs font-bold"
              >
                Usar cores padrão
              </button>
            )}
          </div>

          {products.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {products.map((product) => {
                const ativo = config.temaProdutoId === product.id
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, temaProdutoId: product.id })}
                    className="flex flex-col items-start rounded-2xl border p-3 text-left transition"
                    style={{
                      borderColor: ativo
                        ? hasDynamicTheme
                          ? 'var(--md-sys-color-primary)'
                          : '#e6653e'
                        : 'rgb(36 56 44 / 15%)',
                      backgroundColor:
                        ativo && hasDynamicTheme ? 'var(--md-sys-color-primary-container)' : 'transparent',
                      color:
                        ativo && hasDynamicTheme ? 'var(--md-sys-color-on-primary-container)' : 'inherit',
                    }}
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-24 w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div
                        className="h-24 w-full rounded-xl bg-[length:200%_200%] bg-no-repeat"
                        style={{
                          backgroundImage: `url(${produtosImg})`,
                          backgroundPosition: product.position ?? '0% 0%',
                        }}
                      />
                    )}
                    <span className="mt-2.5 text-sm font-bold">{product.name}</span>
                    <span className="text-xs opacity-70">{ativo ? 'Paleta ativa' : 'Usar estas cores'}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-current/20 p-6 text-center text-sm opacity-75">
              Adicione peças na sua vitrine para escolher uma paleta inspirada nas fotos dos seus produtos.
            </div>
          )}
        </section>
      </main>
    </div>
  )
}