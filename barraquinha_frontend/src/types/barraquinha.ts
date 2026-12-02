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
  | 'edit'
  | 'user'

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

export interface RedesSociais {
  instagram: string
  facebook: string
  tiktok: string
  whatsapp: string
}

export interface ConfigBarraquinha {
  nomeMarca: string
  subtitulo: string
  bio: string
  estado: string
  cidade: string
  avatarUrl?: string
  corToldo: string
  redes: RedesSociais
  feiraAtiva: boolean
  feiraNome: string
  feiraDias: string
  feiraHorario: string
  feiraLocal: string
  temaProdutoId: string | null
}

export interface Artesao {
  id: string
  nome: string
  email: string
  senha: string
  config: ConfigBarraquinha
  products: Produto[]
}