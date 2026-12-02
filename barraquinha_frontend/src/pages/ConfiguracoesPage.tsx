import { useState } from 'react'
import { Link } from 'react-router-dom'
import produtosImg from '../assets/produtos-artesanais.png'
import { CidadeEstadoSelect } from '../components/CidadeEstadoSelect'
import { Icon } from '../components/Icon'
import { SideMenu } from '../components/SideMenu'
import { api } from '../services/api'
import type { Artesao, ConfigBarraquinha } from '../types/barraquinha'
import { LocalFeiraAutocomplete } from '../components/LocalFeiraAutocomplete'

interface ConfiguracoesPageProps {
  artesao: Artesao
  onChangeConfig: (artesaoId: string, novaConfig: ConfigBarraquinha) => Promise<void>
  onLogout: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
  hasDynamicTheme: boolean
}

function formatarDataPtBr(isoDate: string): string {
  if (!isoDate) return ''
  const [ano, mes, dia] = isoDate.split('-').map(Number)
  if (!ano || !mes || !dia) return isoDate
  const data = new Date(ano, mes - 1, dia)
  const diaSemana = data
    .toLocaleDateString('pt-BR', { weekday: 'short' })
    .replace('.', '')
  const capitalizado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1)
  return `${capitalizado}, ${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${ano}`
}

function formatarHorarioIntervalo(inicio: string, fim: string): string {
  const fmt = (h: string) => {
    if (!h) return ''
    const [hh, mm] = h.split(':')
    return mm && mm !== '00' ? `${hh}h${mm}` : `${hh}h`
  }
  const hIni = fmt(inicio)
  const hFim = fmt(fim)
  if (hIni && hFim) return `${hIni} às ${hFim}`
  return hIni || hFim || ''
}

function AgendaFeiraCampos({
  config,
  onAtualizar,
}: {
  config: ConfigBarraquinha
  onAtualizar: (parcial: Partial<ConfigBarraquinha>) => void
}) {
  const [apenasUmDia, setApenasUmDia] = useState(true)
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [horaInicio, setHoraInicio] = useState('09:00')
  const [horaFim, setHoraFim] = useState('17:00')

  const sincronizarDatas = (umDia: boolean, dIni: string, dFim: string) => {
    if (!dIni) return
    const inicioFmt = formatarDataPtBr(dIni)
    if (umDia || !dFim) {
      onAtualizar({ feiraDias: inicioFmt })
      return
    }
    const fimFmt = formatarDataPtBr(dFim)
    onAtualizar({ feiraDias: `${inicioFmt} até ${fimFmt}` })
  }

  const sincronizarHorarios = (hIni: string, hFim: string) => {
    const texto = formatarHorarioIntervalo(hIni, hFim)
    if (texto) onAtualizar({ feiraHorario: texto })
  }

  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Nome do evento / feira
          <input
            placeholder="Ex: Feira do Largo"
            value={config.feiraNome}
            onChange={(e) => onAtualizar({ feiraNome: e.target.value })}
            className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
          />
        </label>

        <LocalFeiraAutocomplete
          value={config.feiraLocal}
          cidade={config.cidade}
          estado={config.estado}
          onChange={(novoLocal) => onAtualizar({ feiraLocal: novoLocal })}
        />
      </div>

      {/* Seletor de 1 dia ou intervalo de datas */}
      <div className="rounded-2xl border border-current/10 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider opacity-75">
            Participação nos dias da feira
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setApenasUmDia(true)
                sincronizarDatas(true, dataInicio, dataFim)
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                apenasUmDia ? 'bg-[#e6653e] text-white' : 'border border-current/20 opacity-75'
              }`}
            >
              Apenas 1 dia
            </button>
            <button
              type="button"
              onClick={() => {
                setApenasUmDia(false)
                sincronizarDatas(false, dataInicio, dataFim)
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                !apenasUmDia ? 'bg-[#e6653e] text-white' : 'border border-current/20 opacity-75'
              }`}
            >
              De dia X até dia Y
            </button>
          </div>
        </div>

        <div className={`mt-4 grid gap-4 ${apenasUmDia ? 'sm:grid-cols-1 max-w-xs' : 'sm:grid-cols-2'}`}>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {apenasUmDia ? 'Data da feira' : 'Data inicial (De)'}
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => {
                const novaData = e.target.value
                setDataInicio(novaData)
                sincronizarDatas(apenasUmDia, novaData, dataFim)
              }}
              className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
            />
          </label>

          {!apenasUmDia && (
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Data final (Até)
              <input
                type="date"
                min={dataInicio || undefined}
                value={dataFim}
                onChange={(e) => {
                  const novaDataFim = e.target.value
                  setDataFim(novaDataFim)
                  sincronizarDatas(false, dataInicio, novaDataFim)
                }}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>
          )}
        </div>

        {/* Seletor de horário */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Horário de início
            <input
              type="time"
              value={horaInicio}
              onChange={(e) => {
                const novoIni = e.target.value
                setHoraInicio(novoIni)
                sincronizarHorarios(novoIni, horaFim)
              }}
              className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Horário de encerramento
            <input
              type="time"
              value={horaFim}
              onChange={(e) => {
                const novoFim = e.target.value
                setHoraFim(novoFim)
                sincronizarHorarios(horaInicio, novoFim)
              }}
              className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
            />
          </label>
        </div>

        {/* Prévia exata do que será exibido no card da vitrine */}
        <div className="mt-4 rounded-xl bg-current/[0.04] px-3.5 py-2.5 text-xs">
          <span className="font-bold opacity-70">Prévia no card da vitrine: </span>
          <span className="font-semibold">
            {config.feiraDias || 'Selecione a data'} · {config.feiraHorario || 'Selecione o horário'}
          </span>
        </div>
      </div>
    </div>
  )
}

export function ConfiguracoesPage({
  artesao,
  onChangeConfig,
  onLogout,
  darkMode,
  onToggleDarkMode,
  hasDynamicTheme,
}: ConfiguracoesPageProps) {
  const { config, products } = artesao
  const [menuOpen, setMenuOpen] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)

  const atualizarConfig = (parcial: Partial<ConfigBarraquinha>) => {
    void onChangeConfig(artesao.id, { ...config, ...parcial })
  }

  const atualizarRede = (campo: keyof ConfigBarraquinha['redes'], valor: string) => {
    void onChangeConfig(artesao.id, {
      ...config,
      redes: { ...config.redes, [campo]: valor },
    })
  }

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setEnviandoFoto(true)
    try {
      const url = await api.uploadImagem(file)
      await onChangeConfig(artesao.id, { ...config, avatarUrl: url })
    } finally {
      setEnviandoFoto(false)
    }
  }

  const cardBgStyle = hasDynamicTheme
    ? { backgroundColor: 'var(--md-sys-color-surface-container)' }
    : darkMode
      ? { backgroundColor: '#1f2622' }
      : { backgroundColor: '#ffffff' }

  return (
    <div className="min-h-screen pb-16">
      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        usuario={artesao}
        onLogout={onLogout}
        hasDynamicTheme={hasDynamicTheme}
      />

      <header className="sticky top-0 z-30 border-b border-current/10 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-5xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <button className="icon-button shrink-0" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
              <Icon name="menu" size={23} />
            </button>
            <Link to="/" className="font-display text-xl tracking-[-.03em] sm:text-2xl">
              Barraquinha<span style={{ color: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#e6653e' }}>.</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="shrink-0 rounded-full border border-current/15 px-3 py-2 text-xs font-bold"
            >
              {darkMode ? 'Claro' : 'Escuro'}
            </button>

            <Link
              to={`/barraquinha/${artesao.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold sm:px-5 sm:py-2.5 sm:text-sm"
              style={{
                backgroundColor: hasDynamicTheme ? 'var(--md-sys-color-primary)' : '#24382c',
                color: hasDynamicTheme ? 'var(--md-sys-color-on-primary)' : '#ffffff',
              }}
            >
              <span>Ver barraquinha</span>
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
            Edite as informações do seu perfil, suas redes sociais, sua agenda de feiras e a paleta de cores da página.
          </p>
        </div>

        <section className="rounded-3xl border border-current/10 p-6 sm:p-8" style={cardBgStyle}>
          <h2 className="font-display text-2xl font-bold">Perfil da vitrine</h2>

          <div className="mt-5 flex flex-wrap items-center gap-5">
            <div
              className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-current/15 font-display text-2xl font-bold text-white"
              style={{ backgroundColor: config.corToldo || '#e6653e' }}
            >
              {config.avatarUrl ? (
                <img src={config.avatarUrl} alt={config.nomeMarca} className="h-full w-full object-cover" />
              ) : (
                config.nomeMarca.trim().charAt(0).toUpperCase() || 'B'
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="cursor-pointer rounded-full border border-current/20 px-4 py-2 text-xs font-bold">
                {enviandoFoto ? 'Enviando foto...' : 'Escolher foto de perfil'}
                <input type="file" accept="image/*" onChange={handleUploadAvatar} className="hidden" />
              </label>

              <label className="flex items-center gap-2 text-xs font-bold">
                Cor do toldo na feirinha:
                <input
                  type="color"
                  value={config.corToldo || '#e6653e'}
                  onChange={(e) => atualizarConfig({ corToldo: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Nome da marca ou barraquinha
              <input
                value={config.nomeMarca}
                onChange={(e) => atualizarConfig({ nomeMarca: e.target.value })}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <CidadeEstadoSelect
              estado={config.estado}
              cidade={config.cidade}
              onChange={(novoEstado, novaCidade) => atualizarConfig({ estado: novoEstado, cidade: novaCidade })}
            />

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Subtítulo
              <input
                value={config.subtitulo}
                onChange={(e) => atualizarConfig({ subtitulo: e.target.value })}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Sobre seu trabalho (Bio)
              <textarea
                rows={3}
                value={config.bio}
                onChange={(e) => atualizarConfig({ bio: e.target.value })}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-current/10 p-6 sm:p-8" style={cardBgStyle}>
          <h2 className="font-display text-2xl font-bold">Redes sociais e WhatsApp</h2>
          <p className="mt-1 text-sm opacity-75">
            Apenas os campos preenchidos aparecerão na sua vitrine. O WhatsApp também ativa o botão de interesse nas peças.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              WhatsApp (com DDD)
              <input
                placeholder="Ex: (41) 99999-9999"
                value={config.redes.whatsapp}
                onChange={(e) => atualizarRede('whatsapp', e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Instagram (@usuario ou link)
              <input
                placeholder="Ex: @marinafaz"
                value={config.redes.instagram}
                onChange={(e) => atualizarRede('instagram', e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              TikTok (@usuario ou link)
              <input
                placeholder="Ex: @marinafaz"
                value={config.redes.tiktok}
                onChange={(e) => atualizarRede('tiktok', e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Facebook (usuário ou link)
              <input
                placeholder="Ex: marinafazartesanato"
                value={config.redes.facebook}
                onChange={(e) => atualizarRede('facebook', e.target.value)}
                className="rounded-xl border border-current/15 bg-transparent px-4 py-2.5 outline-none"
              />
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-current/10 p-6 sm:p-8" style={cardBgStyle}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold">Agenda de Feira</h2>
              <p className="mt-1 text-xs opacity-70">
                Selecione datas, horários e local de forma padronizada para evitar erros de digitação.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={config.feiraAtiva}
                onChange={(e) => atualizarConfig({ feiraAtiva: e.target.checked })}
              />
              Exibir card na vitrine
            </label>
          </div>

          {config.feiraAtiva && <AgendaFeiraCampos config={config} onAtualizar={atualizarConfig} />}
        </section>

        <section className="rounded-3xl border border-current/10 p-6 sm:p-8" style={cardBgStyle}>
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
                onClick={() => atualizarConfig({ temaProdutoId: null })}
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
                    onClick={() => atualizarConfig({ temaProdutoId: product.id })}
                    className="flex flex-col items-start rounded-2xl border p-3 text-left transition"
                    style={{
                      borderColor: ativo
                        ? hasDynamicTheme
                          ? 'var(--md-sys-color-primary)'
                          : '#e6653e'
                        : 'rgb(128 128 128 / 25%)',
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