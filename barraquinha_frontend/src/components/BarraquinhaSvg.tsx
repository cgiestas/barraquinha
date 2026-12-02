import type { Artesao } from '../types/barraquinha'

interface BarraquinhaSvgProps {
  artesao: Artesao
  lado: 'esquerda' | 'direita'
}

export function BarraquinhaSvg({ artesao, lado }: BarraquinhaSvgProps) {
  const { config, products } = artesao
  const corPrincipal = config.corToldo || '#e6653e'
  const inicial = config.nomeMarca.trim().charAt(0).toUpperCase() || 'B'
  const localidade =
    config.cidade && config.estado ? `${config.cidade}, ${config.estado}` : config.cidade || config.estado

  return (
    <div className="group relative flex flex-col items-center transition-transform duration-300 hover:-translate-y-1.5">
      {/* Ilustração da Barraquinha em SVG */}
      <svg
        viewBox="0 0 320 270"
        className="w-full max-w-[310px] drop-shadow-sm"
        aria-label={`Barraquinha ${config.nomeMarca}`}
      >
        {/* Sombra no chão da feirinha */}
        <ellipse cx="160" cy="256" rx="132" ry="10" fill="currentColor" opacity="0.10" />

        {/* Estrutura traseira e postes de madeira */}
        <rect x="46" y="88" width="12" height="162" rx="4" fill="#8c5a3c" />
        <rect x="262" y="88" width="12" height="162" rx="4" fill="#8c5a3c" />
        <rect x="56" y="96" width="208" height="92" fill="#f5efe6" opacity="0.55" />

        {/* Bandeirinhas decorativas internas */}
        <path d="M58 102 Q160 124 262 102" fill="none" stroke="#8c5a3c" strokeWidth="1.5" />
        <polygon points="82,107 94,109 87,120" fill={corPrincipal} />
        <polygon points="118,112 130,113 123,124" fill="#f0d96f" />
        <polygon points="154,114 166,114 160,125" fill="#3e9864" />
        <polygon points="190,113 202,112 197,124" fill={corPrincipal} />
        <polygon points="226,109 238,107 233,120" fill="#f0d96f" />

        {/* Vasinhos e artesanatos decorativos no balcão */}
        <rect x="74" y="166" width="22" height="22" rx="6" fill="#c97b53" />
        <circle cx="85" cy="161" r="7" fill="#3e9864" />
        <path d="M224 188 L228 168 L244 168 L248 188 Z" fill="#d9a05b" />
        <circle cx="236" cy="163" r="5" fill={corPrincipal} />

        {/* Balcão / Mesa de madeira */}
        <rect x="34" y="186" width="252" height="14" rx="6" fill="#a86f49" />
        <rect x="42" y="200" width="236" height="50" rx="4" fill="#c4875e" />
        {/* Tábuas verticais do balcão */}
        <line x1="88" y1="200" x2="88" y2="250" stroke="#9e6642" strokeWidth="2" />
        <line x1="136" y1="200" x2="136" y2="250" stroke="#9e6642" strokeWidth="2" />
        <line x1="184" y1="200" x2="184" y2="250" stroke="#9e6642" strokeWidth="2" />
        <line x1="232" y1="200" x2="232" y2="250" stroke="#9e6642" strokeWidth="2" />

        {/* Placa pendurada no balcão com o nome da marca */}
        <rect x="76" y="208" width="168" height="32" rx="10" fill="#fffdf9" stroke="#8c5a3c" strokeWidth="2" />
        <text
          x="160"
          y="228"
          textAnchor="middle"
          fill="#24382c"
          fontSize="13"
          fontWeight="700"
          fontFamily="Fraunces, serif"
        >
          {config.nomeMarca.length > 20 ? `${config.nomeMarca.slice(0, 19)}…` : config.nomeMarca}
        </text>

        {/* Toldo Listrado */}
        <path d="M24 84 L48 26 L272 26 L296 84 Z" fill="#fffdf9" stroke="#8c5a3c" strokeWidth="2" />
        {/* Listras do toldo */}
        <polygon points="48,26 85,26 69,84 24,84" fill={corPrincipal} />
        <polygon points="122,26 160,26 160,84 114,84" fill={corPrincipal} />
        <polygon points="198,26 235,26 251,84 206,84" fill={corPrincipal} />

        {/* Babado ondulado do toldo */}
        {[24, 69, 114, 160, 206, 251].map((x, idx) => (
          <path
            key={x}
            d={`M${x} 84 Q${x + 22.5} 100 ${x + 45} 84 Z`}
            fill={idx % 2 === 0 ? corPrincipal : '#fffdf9'}
            stroke="#8c5a3c"
            strokeWidth="1.5"
          />
        ))}
      </svg>

      {/* Avatar / Ícone de perfil do artesão centralizado na barraquinha */}
      <div className="absolute top-[112px] flex flex-col items-center">
        <div
          className="grid h-16 w-16 place-items-center overflow-hidden rounded-full border-4 border-white shadow-md transition-transform duration-300 group-hover:scale-105"
          style={{ backgroundColor: corPrincipal }}
        >
          {config.avatarUrl ? (
            <img src={config.avatarUrl} alt={config.nomeMarca} className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-2xl font-bold text-white">{inicial}</span>
          )}
        </div>
      </div>

      {/* Informações resumidas abaixo da barraquinha */}
      <div className="mt-1 flex flex-col items-center text-center">
        <span className="text-xs font-bold uppercase tracking-wider opacity-60">
          {localidade || 'Artesanato local'} · {products.length}{' '}
          {products.length === 1 ? 'peça' : 'peças'}
        </span>
        <p className="mt-0.5 line-clamp-1 max-w-[260px] text-xs opacity-75">{config.subtitulo}</p>
        <span
          className="mt-2 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-bold transition"
          style={{ backgroundColor: corPrincipal, color: '#ffffff' }}
        >
          {lado === 'esquerda' ? 'Visitar barraquinha →' : '← Visitar barraquinha'}
        </span>
      </div>
    </div>
  )
}