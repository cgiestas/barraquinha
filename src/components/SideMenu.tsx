import { Link, useLocation } from 'react-router-dom'
import type { Artesao } from '../types/barraquinha'
import { Icon } from './Icon'

interface SideMenuProps {
  open: boolean
  onClose: () => void
  usuario: Artesao | null
  onLogout: () => void
  hasDynamicTheme: boolean
}

export function SideMenu({ open, onClose, usuario, onLogout, hasDynamicTheme }: SideMenuProps) {
  const location = useLocation()

  return (
    <>
      {open && <button className="menu-backdrop" aria-label="Fechar menu" onClick={onClose} />}

      <aside className={`side-menu ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="flex items-center justify-between border-b border-current/10 pb-5">
          <span className="font-display text-2xl">
            Barraquinha<span style={{ color: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#e6653e' }}>.</span>
          </span>
          <button className="icon-button" onClick={onClose} aria-label="Fechar menu">
            <Icon name="close" />
          </button>
        </div>

        {usuario && (
          <div className="mt-5 rounded-2xl border border-current/10 px-4 py-3 text-xs">
            <p className="opacity-65">Conectado como</p>
            <p className="mt-0.5 text-sm font-bold">{usuario.nome}</p>
            <p className="mt-0.5 opacity-70">{usuario.config.nomeMarca}</p>
          </div>
        )}

        <nav className="mt-6 space-y-2">
          <Link
            to="/"
            onClick={onClose}
            className={`menu-link ${location.pathname === '/' ? 'active' : ''}`} > <Icon name="store" /> Feirinha (todas as barracas) </Link>  {usuario ? ( <> <Link to={`/barraquinha/${usuario.id}`}
                onClick={onClose}
                className={`menu-link ${location.pathname === `/barraquinha/${usuario.id}` ? 'active' : ''}`} > <Icon name="user" /> Minha barraquinha </Link>  <Link to="/configuracoes" onClick={onClose} className={`menu-link ${location.pathname === '/configuracoes' ? 'active' : ''}`}
              >
                <Icon name="settings" />
                Configurar conta
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={onClose}
                className={`menu-link ${location.pathname === '/login' ? 'active' : ''}`} > <Icon name="user" /> Entrar </Link>  <Link to="/cadastro" onClick={onClose} className={`menu-link ${location.pathname === '/cadastro' ? 'active' : ''}`}
              >
                <Icon name="store" />
                Quero minha barraquinha
              </Link>
            </>
          )}
        </nav>

        <div className="mt-auto space-y-3">
          {usuario && (
            <button
              type="button"
              onClick={() => {
                onLogout()
                onClose()
              }}
              className="w-full rounded-xl border border-current/15 py-2.5 text-xs font-bold opacity-80 transition hover:opacity-100"
            >
              Sair da conta
            </button>
          )}

          <div
            className="rounded-3xl p-5 transition-colors duration-500"
            style={{
              backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-secondary-container)' : '#f0d96f',
              color: hasDynamicTheme ? 'var(--md-sys-color-on-secondary-container)' : '#24382c',
            }}
          >
            <p className="font-display text-xl leading-tight">Feito à mão, feito com afeto.</p>
            <p className="mt-2 text-sm opacity-75">Conheça histórias por trás de cada peça.</p>
          </div>
        </div>
      </aside>
    </>
  )
}