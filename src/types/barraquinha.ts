export type IconName =
  | 'menu'
  | 'search'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'whatsapp'
  | 'calendar'
  | 'clock'
  | 'map'
  | 'heart'
  | 'arrow'
  | 'close'
  | 'store'
  | 'settings'
  | 'help'
  | 'trash'
  | 'plus'

export interface Produto {
  id: string
  name: string
  category: string
  price: string
  tag: string
  imageUrl?: string
  position?: string
  col?: number
  row?: number
}

export interface ConfigBarraquinha {
  nomeMarca: string
  subtitulo: string
  bio: string
  estado: string
  cidade: string
  feiraAtiva: boolean
  feiraNome: string
  feiraDias: string
  feiraHorario: string
  feiraLocal: string
  temaProdutoId: string | null
}

export interface UsuarioArtesao {
  nome: string
  email: string
}