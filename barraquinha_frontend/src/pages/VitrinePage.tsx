import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import produtosImg from '../assets/produtos-artesanais.png'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import { api } from '../services/api'
import type { Artesao, ConfigBarraquinha, IconName, Produto } from '../types/barraquinha'

interface VitrinePageProps {
  artesao: Artesao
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
  hasDynamicTheme: boolean
}

function normalizarUrlRede(valor: string, tipo: IconName): string | null {
  const limpo = valor.trim()
  if (!limpo) return null

  if (tipo === 'whatsapp') {
    const apenasDigitos = limpo.replace(/\D/g, '')
    if (!apenasDigitos) return null
    const numeroComPais = apenasDigitos.length <= 11 ? `55${apenasDigitos}` : apenasDigitos
    return `https://wa.me/${numeroComPais}`
  }

  if (limpo.startsWith('http://') || limpo.startsWith('https://')) {
    return limpo
  }

  const usuarioSemArroba = limpo.replace(/^@/, '')
  if (tipo === 'instagram') return `https://instagram.com/${usuarioSemArroba}`
  if (tipo === 'tiktok') return `https://tiktok.com/@${usuarioSemArroba}`
  if (tipo === 'facebook') return `https://facebook.com/${usuarioSemArroba}`

  return `https://${limpo}`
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
  artesao,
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
  hasDynamicTheme,
}: VitrinePageProps) {
  const { config, products } = artesao
  const ehDonoDaBarraquinha = Boolean(usuarioLogado && usuarioLogado.id === artesao.id)

  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [enviandoAvatar, setEnviandoAvatar] = useState(false)

  const [formAberto, setFormAberto] = useState(false)
  const [nomePeca, setNomePeca] = useState('')
  const [categoriaPeca, setCategoriaPeca] = useState('Cerâmica')
  const [precoPeca, setPrecoPeca] = useState('')
  const [tagPeca, setTagPeca] = useState('Novo')
  const [arquivoFoto, setArquivoFoto] = useState<File | null>(null)
  const [salvandoPeca, setSalvandoPeca] = useState(false)

  const [editandoPeca, setEditandoPeca] = useState<Produto | null>(null)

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

  const handleTrocarAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setEnviandoAvatar(true)
    try {
      const url = await api.uploadImagem(file)
      await onUpdateConfig(artesao.id, { ...config, avatarUrl: url })
    } finally {
      setEnviandoAvatar(false)
      e.target.value = ''
    }
  }

  const handleCadastrarPeca = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nomePeca.trim() || !precoPeca.trim()) return

    setSalvandoPeca(true)
    try {
      let imageUrl: string | undefined
      if (arquivoFoto) {
        imageUrl = await api.uploadImagem(arquivoFoto)
      }

      await onAddProduct(artesao.id, {
        name: nomePeca.trim(),
        category: categoriaPeca.trim() || 'Artesanato',
        price: precoPeca.startsWith('R$') ? precoPeca.trim() : `R$ ${precoPeca.trim()}`,
        tag: tagPeca.trim(),
        imageUrl,
      })

      setNomePeca('')
      setPrecoPeca('')
      setArquivoFoto(null)
      setFormAberto(false)
    } finally {
      setSalvandoPeca(false)
    }
  }

  const handleSalvarEdicao = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editandoPeca || !editandoPeca.name.trim() || !editandoPeca.price.trim()) return

    await onEditProduct(artesao.id, {
      ...editandoPeca,
      name: editandoPeca.name.trim(),
      category: editandoPeca.category.trim() || 'Artesanato',
      price: editandoPeca.price.startsWith('R$') ? editandoPeca.price.trim() : `R$ ${editandoPeca.price.trim()}`,
      tag: editandoPeca.tag.trim(),
    })

    setEditandoPeca(null)
  }

  const linksSociais = useMemo(() => {
    const lista: { nome: IconName; href: string }[] = []
    const redesMap: [IconName, string][] = [
      ['instagram', config.redes.instagram],
      ['facebook', config.redes.facebook],
      ['tiktok', config.redes.tiktok],
      ['whatsapp', config.redes.whatsapp],
    ]

    for (const [nome, valor] of redesMap) {
      const href = normalizarUrlRede(valor, nome)
      if (href) lista.push({ nome, href })
    }

    return lista
  }, [config.redes])

  const whatsappBaseUrl = normalizarUrlRede(config.redes.whatsapp, 'whatsapp')

  const inicialMarca = config.nomeMarca.trim().charAt(0).toUpperCase() || 'B'
  const localidadeTexto =
    config.cidade && config.estado ? `${config.cidade}, ${config.estado}` : config.cidade || config.estado

  return (
    <>
      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        usuario={usuarioLogado}
        onLogout={onLogout}
        hasDynamicTheme={hasDynamicTheme}
      />

      <header className="sticky top-0 z-30 border-b border-current/10 backdrop-blur-xl transition-colors duration-500">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-10">
          <button className="icon-button shrink-0" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
            <Icon name="menu" size={23} />
          </button>

          <Link to="/" className="font-display hidden text-[27px] tracking-[-.03em] sm:block">
            Barraquinha<span style={{ color: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#e6653e' }}>.</span>
          </Link>

          <label className="search-box">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(event) => {
                const valor = event.target.value
                setQuery(valor)
                if (valor.trim().length === 1) {
                  document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' })
                }
              }}
              placeholder={`Buscar em ${config.nomeMarca}`}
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
            className="shrink-0 rounded-full border border-current/15 px-3 py-2 text-xs font-bold transition"
          >
            {darkMode ? 'Claro' : 'Escuro'}
          </button>

          {ehDonoDaBarraquinha ? (
            <Link
              to="/configuracoes"
              className="shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition md:px-5 md:py-3 md:text-sm"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
              }}
            >
              <span className="sm:hidden">Configurar</span>
              <span className="hidden sm:inline">Configurar conta</span>
            </Link>
          ) : !usuarioLogado ? (
            <Link
              to="/cadastro"
              className="shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition md:px-5 md:py-3 md:text-sm"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
              }}
            >
              <span className="sm:hidden">Criar</span>
              <span className="hidden sm:inline">Quero minha barraquinha</span>
            </Link>
          ) : null}
        </div>
      </header>

      <main>
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-10">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold opacity-70 hover:opacity-100">
            ← Voltar para a feirinha
          </Link>
        </div>

        <section className="profile-shell">
          <div className="profile-orbit">
            {ehDonoDaBarraquinha ? (
              <label
                className="avatar-frame group relative block cursor-pointer"
                title="Clique para alterar a foto de perfil da barraquinha"
              >
                <div className="avatar-art" aria-label={`Avatar de ${config.nomeMarca}`}>
                  {config.avatarUrl ? (
                    <img src={config.avatarUrl} alt={config.nomeMarca} className="h-full w-full object-cover" />
                  ) : (
                    <span>{inicialMarca}</span>
                  )}
                </div>
                <span className="absolute inset-2 z-10 grid place-items-center rounded-full bg-black/55 px-2 text-center text-xs font-bold text-white opacity-0 transition group-hover:opacity-100">
                  {enviandoAvatar ? 'Enviando...' : 'Alterar foto'}
                </span>
                <input type="file" accept="image/*" onChange={handleTrocarAvatar} className="hidden" />
              </label>
            ) : (
              <div className="avatar-frame">
                <div className="avatar-art" aria-label={`Avatar de ${config.nomeMarca}`}>
                  {config.avatarUrl ? (
                    <img src={config.avatarUrl} alt={config.nomeMarca} className="h-full w-full object-cover" />
                  ) : (
                    <span>{inicialMarca}</span>
                  )}
                </div>
              </div>
            )}
            <span className="online-dot" title="Aceitando encomendas" />
          </div>

          <div className="profile-copy">
            {localidadeTexto && <div className="eyebrow">{localidadeTexto}</div>}
            <h1>{config.nomeMarca}</h1>
            <p className="subtitle">{config.subtitulo}</p>
            <p className="bio">{config.bio}</p>

            {linksSociais.length > 0 && (
              <div className="socials" aria-label="Redes sociais">
                {linksSociais.map((rede) => (
                  <a
                    key={rede.nome}
                    href={rede.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={rede.nome}
                    className={rede.nome === 'whatsapp' ? 'whatsapp' : ''}
                  >
                    <Icon name={rede.nome} size={19} />
                  </a>
                ))}
                <span className="ml-1 hidden text-xs font-bold uppercase tracking-widest opacity-50 sm:inline">
                  vamos conversar
                </span>
              </div>
            )}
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

              {ehDonoDaBarraquinha && (
                <button
                  type="button"
                  onClick={() => {
                    setEditandoPeca(null)
                    setFormAberto((prev) => !prev)
                  }}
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

          {ehDonoDaBarraquinha && formAberto && (
            <form
              onSubmit={handleCadastrarPeca}
              className="mt-6 rounded-3xl border border-current/15 p-6"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-surface-container)' : 'rgb(128 128 128 / 8%)',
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
                    onChange={(e) => setArquivoFoto(e.target.files?.[0] || null)}
                    className="rounded-xl border border-dashed border-current/25 p-2.5 text-xs font-normal"
                  />
                </label>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={salvandoPeca}
                  className="rounded-full px-6 py-2.5 text-xs font-bold disabled:opacity-50"
                  style={{
                    backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                    color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
                  }}
                >
                  {salvandoPeca ? 'Salvando...' : 'Publicar peça'}
                </button>
              </div>
            </form>
          )}

          {ehDonoDaBarraquinha && editandoPeca && (
            <form
              onSubmit={handleSalvarEdicao}
              className="mt-6 rounded-3xl border border-current/15 p-6"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-surface-container)' : 'rgb(128 128 128 / 8%)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">Editando: {editandoPeca.name}</h3>
                <button type="button" onClick={() => setEditandoPeca(null)} className="text-xs font-bold underline">
                  Cancelar
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="flex flex-col gap-1 text-xs font-bold">
                  Nome da peça
                  <input
                    required
                    value={editandoPeca.name}
                    onChange={(e) => setEditandoPeca({ ...editandoPeca, name: e.target.value })}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold">
                  Categoria
                  <input
                    value={editandoPeca.category}
                    onChange={(e) => setEditandoPeca({ ...editandoPeca, category: e.target.value })}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold">
                  Preço
                  <input
                    required
                    value={editandoPeca.price}
                    onChange={(e) => setEditandoPeca({ ...editandoPeca, price: e.target.value })}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold">
                  Etiqueta
                  <input
                    value={editandoPeca.tag}
                    onChange={(e) => setEditandoPeca({ ...editandoPeca, tag: e.target.value })}
                    className="rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm font-normal outline-none"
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
                  Salvar alterações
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
                const mensagemZap = encodeURIComponent(
                  `Olá! Vi a peça "${product.name}" (${product.price}) na barraquinha ${config.nomeMarca} e tenho interesse.`,
                )
                const linkZapPeca = whatsappBaseUrl ? `${whatsappBaseUrl}?text=${mensagemZap}` : null

                return (
                  <article className="product-card" key={product.id}>
                    <div className="relative overflow-hidden rounded-[22px]">
                      <ProductImage product={product} />
                      {product.tag && <span className="product-tag">{product.tag}</span>}

                      {ehDonoDaBarraquinha ? (
                        <div className="absolute right-3 top-3 flex gap-1.5">
                          <button
                            type="button"
                            className="favorite !static"
                            onClick={() => {
                              setFormAberto(false)
                              setEditandoPeca(product)
                            }}
                            aria-label={`Editar ${product.name}`}
                            title="Editar peça"
                          >
                            <Icon name="edit" size={16} />
                          </button>

                          <button
                            type="button"
                            className="favorite !static hover:!text-red-600"
                            onClick={() => onRemoveProduct(artesao.id, product.id)}
                            aria-label={`Remover ${product.name}`}
                            title="Remover peça"
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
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

                    {linkZapPeca && (
                      <a
                        href={linkZapPeca}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-current/15 py-2 text-xs font-bold transition hover:border-[#3e9864] hover:bg-[#3e9864] hover:text-white"
                      >
                        <Icon name="whatsapp" size={15} />
                        Tenho interesse
                      </a>
                    )}
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-state mt-6">
              <span><Icon name={products.length === 0 ? 'store' : 'search'} size={26} /></span>
              <h3>{products.length === 0 ? 'Esta barraquinha ainda não tem peças' : 'Nenhuma peça por aqui'}</h3>
              <p>
                {products.length === 0
                  ? ehDonoDaBarraquinha
                    ? 'Adicione sua primeira peça artesanal para começar a mostrar seu trabalho.'
                    : 'O artesão ainda está preparando as peças desta barraquinha.'
                  : 'Tente buscar outro nome ou explorar todas as categorias.'}
              </p>
              {products.length === 0 && ehDonoDaBarraquinha ? (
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