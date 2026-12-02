import { useEffect, useState } from 'react'

interface EstadoIBGE {
  sigla: string
  nome: string
}

interface MunicipioIBGE {
  id: number
  nome: string
}

interface CidadeEstadoSelectProps {
  estado: string
  cidade: string
  onChange: (novoEstado: string, novaCidade: string) => void
  required?: boolean
}

export function CidadeEstadoSelect({ estado, cidade, onChange, required = false }: CidadeEstadoSelectProps) {
  const [estados, setEstados] = useState<EstadoIBGE[]>([])
  const [cidades, setCidades] = useState<MunicipioIBGE[]>([])
  const [carregandoCidades, setCarregandoCidades] = useState(false)

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
      .then((res) => res.json())
      .then((data: EstadoIBGE[]) => setEstados(data))
      .catch(() => setEstados([]))
  }, [])

  useEffect(() => {
    if (!estado) {
      setCidades([])
      return
    }

    let cancelled = false
    setCarregandoCidades(true)

    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${estado}/municipios?orderBy=nome`)
      .then((res) => res.json())
      .then((data: MunicipioIBGE[]) => {
        if (!cancelled) setCidades(data)
      })
      .catch(() => {
        if (!cancelled) setCidades([])
      })
      .finally(() => {
        if (!cancelled) setCarregandoCidades(false)
      })

    return () => {
      cancelled = true
    }
  }, [estado])

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Estado
        <select
          required={required}
          value={estado}
          onChange={(e) => onChange(e.target.value, '')}
          className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none"
        >
          <option value="" className="text-neutral-900">
            Selecione o estado
          </option>
          {estados.map((uf) => (
            <option key={uf.sigla} value={uf.sigla} className="text-neutral-900">
              {uf.nome} ({uf.sigla})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Cidade
        <select
          required={required}
          disabled={!estado || carregandoCidades}
          value={cidade}
          onChange={(e) => onChange(estado, e.target.value)}
          className="rounded-xl border border-current/15 bg-transparent px-4 py-3 outline-none disabled:opacity-50"
        >
          <option value="" className="text-neutral-900">
            {!estado
              ? 'Escolha o estado primeiro'
              : carregandoCidades
                ? 'Carregando cidades...'
                : 'Selecione a cidade'}
          </option>
          {cidades.map((mun) => (
            <option key={mun.id} value={mun.nome} className="text-neutral-900">
              {mun.nome}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}