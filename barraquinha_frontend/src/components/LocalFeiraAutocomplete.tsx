import { useEffect, useState } from 'react'
import { Icon } from './Icon'

interface LocalFeiraAutocompleteProps {
  value: string
  cidade?: string
  estado?: string
  onChange: (novoLocal: string) => void
}

interface NominatimItem {
  place_id: number
  display_name: string
  name?: string
}

export function LocalFeiraAutocomplete({
  value,
  cidade,
  estado,
  onChange,
}: LocalFeiraAutocompleteProps) {
  const [sugestoes, setSugestoes] = useState<NominatimItem[]>([])
  const [buscando, setBuscando] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const termo = value.trim()
    if (!aberto || termo.length < 3) {
      setSugestoes([])
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setBuscando(true)
      try {
        const contextoCidade = cidade ? `${cidade}${estado ? `, ${estado}` : ''}` : ''
        const queryCompleta = contextoCidade ? `${termo}, ${contextoCidade}, Brasil` : `${termo}, Brasil`
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(queryCompleta)}`

        const resp = await fetch(url, {
          signal: controller.signal,
          headers: { 'Accept-Language': 'pt-BR' },
        })
        if (!resp.ok) return

        const dados = (await resp.json()) as NominatimItem[]
        setSugestoes(dados)
      } catch {
        // ignora cancelamento ou falha de rede momentânea
      } finally {
        setBuscando(false)
      }
    }, 400)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [value, cidade, estado, aberto])

  const formatarSugestao = (item: NominatimItem) => {
    const partes = item.display_name.split(',').map((p) => p.trim())
    const titulo = item.name || partes[0]
    const bairroOuRua = partes[1] && partes[1] !== titulo ? partes[1] : ''
    return bairroOuRua ? `${titulo} · ${bairroOuRua}` : titulo
  }

  return (
    <div className="relative">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Local da feira (buscar endereço ou praça)
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Ex: Praça da Matriz, Largo da Ordem..."
            value={value}
            onFocus={() => setAberto(true)}
            onBlur={() => window.setTimeout(() => setAberto(false), 180)}
            onChange={(e) => {
              onChange(e.target.value)
              setAberto(true)
            }}
            className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 pr-10 outline-none"
          />
          <span className="pointer-events-none absolute right-3 opacity-60">
            <Icon name="map" size={18} />
          </span>
        </div>
      </label>

      {aberto && (buscando || sugestoes.length > 0) && (
        <div className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-2xl border border-current/15 bg-[#fffdf9] p-1.5 text-left text-[#24382c] shadow-xl">
          {buscando && (
            <p className="px-3 py-2 text-xs opacity-65">Buscando locais no mapa...</p>
          )}

          {!buscando &&
            sugestoes.map((item) => {
              const rotuloCurto = formatarSugestao(item)
              return (
                <button
                  key={item.place_id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onChange(rotuloCurto)
                    setSugestoes([])
                    setAberto(false)
                  }}
                  className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition hover:bg-[#f8f4ec]"
                >
                  <span className="text-xs font-bold">{rotuloCurto}</span>
                  <span className="line-clamp-1 text-[11px] opacity-65">{item.display_name}</span>
                </button>
              )
            })}
        </div>
      )}
    </div>
  )
}