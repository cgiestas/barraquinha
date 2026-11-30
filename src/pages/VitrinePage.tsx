import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import produtosImg from '../assets/produtos-artesanais.png'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import type { ConfigBarraquinha, IconName, Produto, UsuarioArtesao } from '../types/barraquinha'

interface VitrinePageProps {
  config: ConfigBarraquinha
  products: Produto[]
  onAddProduct: (novo: Produto) => void
  onRemoveProduct: (id: string) => void
  favorites: string[]
  onToggleFavorite: (id: string) => void
  usuario: UsuarioArtesao | null
  onLogout: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
  hasDynamicTheme: boolean
}

function ProductImage({ product }: { product: Produto }) {
  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        className="product-image object-cover"
      />
    )
  }

  return (
    <div
      className="product-image"
      style={{ backgroundImage: `url(${produtosImg})`, backgroundPosition: product.position ?? '0% 0%' }}
      role="img"
      aria-label={product.name}
    />
  )
}

export function VitrinePage({
  config,
  products,
  onAddProduct,
  onRemoveProduct,
  favorites,
  onToggleFavorite,
  usuario,
  onLogout,
  darkMode,
  onToggleDarkMode,
  hasDynamicTheme,
}: VitrinePageProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Todos')

  // Estados do formulário de adicionar peça (visível apenas para usuarioArtesao)
  const [formAberto, setFormAberto] = useState(false)
  const [nomePeca, setNomePeca] = useState('')
  const [categoriaPeca, setCategoriaPeca] = useState('Cerâmica')
  const [precoPeca, setPrecoPeca] = useState('')
  const [tagPeca, setTagPeca] = useState('Novo')
  const [fotoPecaUrl, setFotoPecaUrl] = useState('')

  const filters = useMemo(() => {
    const categorias = Array.from(new Set(products.map((p) => p.category)))
    return ['Todos', ...categorias]
  }, [products])

  const visibleProducts = useMemo(() => {
    const termo = query.trim().toLocaleLowerCase()
    return products.filter((product) => {
        const bateCategoria = filter === 'Todos' || product.category === filter
        if (!termo) return bateCategoria

        const bateTexto =
        product.name.toLocaleLowerCase().includes(termo) ||
        product.category.toLocaleLowerCase().includes(termo) ||
        product.tag.toLocaleLowerCase().includes(termo)

        return bateCategoria && bateTexto
        })
    }, [filter, products, query])

  const handleUploadFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFotoPecaUrl(URL.createObjectURL(file))
  }

  const handleCadastrarPeca = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nomePeca.trim() || !precoPeca.trim()) return

    onAddProduct({
      id: `peca-${Date.now()}`,
      name: nomePeca.trim(),
      category: categoriaPeca.trim() || 'Artesanato',
      price: precoPeca.startsWith('R$') ? precoPeca.trim() : `R$ ${precoPeca.trim()}`,
      tag: tagPeca.trim(),
      imageUrl: fotoPecaUrl || undefined,
      position: '0% 0%',
      col: 0,
      row: 0,
    })

    setNomePeca('')
    setPrecoPeca('')
    setFotoPecaUrl('')
    setFormAberto(false)
  }

  const inicialMarca = config.nomeMarca.trim().charAt(0).toUpperCase() || 'B'
  const localidadeTexto = config.cidade && config.estado ? `${config.cidade}, ${config.estado}` : config.cidade || config.estado

  return (
    <>
      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        usuario={usuario}
        onLogout={onLogout}
        hasDynamicTheme={hasDynamicTheme}
      />

      <header className="sticky top-0 z-30 border-b border-current/10 backdrop-blur-xl transition-colors duration-500">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-10">
          <button className="icon-button shrink-0" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
            <Icon name="menu" size={23} />
          </button>
          <Link to="/" className="font-display hidden text-[27px] tracking-[-.03em] sm:block">
            Barraquinha<span style={{ color: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#e6653e' }}>.</span>
          </Link>
          <label className="search-box">
            <Icon name="search" size={19} />
            <input
              value={query}
              onChange={(event) => {
                const valor = event.target.value
                setQuery(valor)
                if (valor.trim().length === 1) {
                    document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' })
                }
                }}
              placeholder="Buscar nessa barraquinha"
              aria-label="Buscar produtos"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Limpar busca" type="button">
                <Icon name="close" size={17} />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="shrink-0 rounded-full border border-current/15 px-3.5 py-2 text-xs font-bold transition"
          >
            {darkMode ? 'Modo claro' : 'Modo escuro'}
          </button>

          {usuario ? (
            <Link
              to="/configuracoes"
              className="hidden rounded-full px-5 py-3 text-sm font-bold transition md:block"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
              }}
            >
              Configurar conta
            </Link>
          ) : (
            <Link
              to="/cadastro"
              className="hidden rounded-full px-5 py-3 text-sm font-bold transition md:block"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
              }}
            >
              Quero minha barraquinha
            </Link>
          )}
        </div>
      </header>

      <main>
        <section className="profile-shell">
          <div className="profile-orbit">
            <div className="avatar-frame">
              <div className="avatar-art" aria-label={`Avatar de ${config.nomeMarca}`}>
                <span>{inicialMarca}</span>
              </div>
            </div>
            <span className="online-dot" title="Aceitando encomendas" />
          </div>

          <div className="profile-copy">
            <div className="eyebrow">{localidadeTexto}</div>
            <h1>{config.nomeMarca}</h1>
            <p className="subtitle">{config.subtitulo}</p>
            <p className="bio">{config.bio}</p>
            <div className="socials" aria-label="Redes sociais">
              {(['instagram', 'facebook', 'tiktok', 'whatsapp'] as IconName[]).map((social) => (
                <a key={social} href="#" aria-label={social} className={social === 'whatsapp' ? 'whatsapp' : ''}>
                  <Icon name={social} size={19} />
                </a>
              ))}
              <span className="ml-1 hidden text-xs font-bold uppercase tracking-widest opacity-50 sm:inline">
                vamos conversar
              </span>
            </div>
          </div>

          {config.feiraAtiva && (
            <div className="fair-card">
              <div className="fair-status">
                <span className="pulse-dot" />
                Presença confirmada
              </div>
              <h2>{config.feiraNome}</h2>
              <div className="fair-row">
                <Icon name="calendar" />
                <div><strong>Dias</strong><span>{config.feiraDias}</span></div>
              </div>
              <div className="fair-row">
                <Icon name="clock" />
                <div><strong>Horário</strong><span>{config.feiraHorario}</span></div>
              </div>
              <div className="fair-row">
                <Icon name="map" />
                <div><strong>Local</strong><span>{config.feiraLocal}</span></div>
              </div>
              <a href="#produtos">Ver peças <Icon name="arrow" size={17} /></a>
            </div>
          )}
        </section>

        <section id="produtos" className="products-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Escolhidos com carinho</p>
              <h2>Peças da <em>barraquinha</em></h2>
            </div>

            <div className="flex items-center gap-4">
              <p>{visibleProducts.length} {visibleProducts.length === 1 ? 'peça encontrada' : 'peças disponíveis'}</p>

              {/* Botão exclusivo para o artesão logado adicionar produtos */}
              {usuario && (
                <button
                  type="button"
                  onClick={() => setFormAberto((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition"
                  style={{
                    backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                    color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
                  }}
                >
                  <Icon name={formAberto ? 'close' : 'plus'} size={16} />
                  {formAberto ? 'Cancelar' : 'Adicionar peça'}
                </button>
              )}
            </div>
          </div>

          {/* Formulário rápido de adição de produto na tela inicial */}
          {usuario && formAberto && (
            <form
              onSubmit={handleCadastrarPeca}
              className="mt-6 rounded-3xl border border-current/15 p-6"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-surface-container)' : '#f8f4ec',
              }}
            >
              <h3 className="font-display text-xl font-bold">Nova peça na vitrine</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="flex flex-col gap-1 text-xs font-bold">
                  Nome da peça
                  <input
                    required
                    placeholder="Ex: Tigela Terracota"
                    value={nomePeca}
                    onChange={(e) => setNomePeca(e.target.value)}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold">
                  Categoria
                  <input
                    placeholder="Ex: Cerâmica"
                    value={categoriaPeca}
                    onChange={(e) => setCategoriaPeca(e.target.value)}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold">
                  Preço
                  <input
                    required
                    placeholder="Ex: R$ 85"
                    value={precoPeca}
                    onChange={(e) => setPrecoPeca(e.target.value)}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold">
                  Etiqueta (opcional)
                  <input
                    placeholder="Ex: Peça única"
                    value={tagPeca}
                    onChange={(e) => setTagPeca(e.target.value)}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold sm:col-span-2 lg:col-span-4">
                  Foto da peça
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadFoto}
                    className="rounded-xl border border-dashed border-current/25 p-2.5 text-xs font-normal"
                  />
                </label>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-full px-6 py-2.5 text-xs font-bold"
                  style={{
                    backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                    color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
                  }}
                >
                  Publicar peça
                </button>
              </div>
            </form>
          )}

          {products.length > 0 && (
            <div className="filters" role="group" aria-label="Filtrar por categoria">
              {filters.map((item) => (
                <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
                  {item}
                </button>
              ))}
            </div>
          )}

          {visibleProducts.length > 0 ? (
            <div className="product-grid mt-6">
              {visibleProducts.map((product) => {
                const liked = favorites.includes(product.id)
                return (
                  <article className="product-card" key={product.id}>
                    <div className="relative overflow-hidden rounded-[22px]">
                      <ProductImage product={product} />
                      {product.tag && <span className="product-tag">{product.tag}</span>}

                      {/* Se for o artesão logado, mostra botão de remover item; se for visitante, mostra favoritar */}
                      {usuario ? (
                        <button
                          type="button"
                          className="favorite hover:!text-red-600"
                          onClick={() => onRemoveProduct(product.id)}
                          aria-label={`Remover ${product.name}`}
                          title="Remover peça"
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`favorite ${liked ? 'liked' : ''}`}
                          onClick={() => onToggleFavorite(product.id)}
                          aria-label={`${liked ? 'Remover' : 'Adicionar'} ${product.name} dos favoritos`}
                        >
                          <Icon name="heart" size={19} filled={liked} />
                        </button>
                      )}
                    </div>
                    <div className="product-info">
                      <div>
                        <p>{product.category}</p>
                        <h3>{product.name}</h3>
                      </div>
                      <strong>{product.price}</strong>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-state mt-6">
              <span><Icon name={products.length === 0 ? 'store' : 'search'} size={26} /></span>
              <h3>{products.length === 0 ? 'Sua barraquinha ainda não tem peças' : 'Nenhuma peça por aqui'}</h3>
              <p>
                {products.length === 0
                  ? 'Adicione sua primeira peça artesanal para começar a encantar seus visitantes.'
                  : 'Tente buscar outro nome ou explorar todas as categorias.'}
              </p>
              {products.length === 0 && usuario ? (
                <button type="button" onClick={() => setFormAberto(true)}>
                  + Adicionar primeira peça
                </button>
              ) : (
                products.length > 0 && (
                  <button type="button" onClick={() => { setQuery(''); setFilter('Todos') }}>
                    Ver todas as peças
                  </button>
                )
              )}
            </div>
          )}
        </section>
      </main>

      <footer>
        <span className="font-display">
          Barraquinha<span style={{ color: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#e6653e' }}>.</span>
        </span>
        <p>Pequenos negócios. Grandes histórias.</p>
        <p>© 2026 · Feito no Brasil</p>
      </footer>
    </>
  )
}