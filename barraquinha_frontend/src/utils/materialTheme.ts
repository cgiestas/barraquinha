import {
  sourceColorFromImage,
  themeFromSourceColor,
  applyTheme,
} from '@material/material-color-utilities'

function canvasParaImagem(canvas: HTMLCanvasElement): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err)
    img.src = canvas.toDataURL('image/png')
  })
}

export async function aplicarTema(
  fonte: HTMLImageElement | HTMLCanvasElement,
  modoEscuro = true,
  alvo: HTMLElement = document.documentElement,
) {
  const imagem = fonte instanceof HTMLCanvasElement ? await canvasParaImagem(fonte) : fonte
  const sourceColor = await sourceColorFromImage(imagem)
  const theme = themeFromSourceColor(sourceColor)

  applyTheme(theme, {
    target: alvo,
    dark: modoEscuro,
  })
}

export function limparTemaMaterialYou(alvo: HTMLElement = document.documentElement) {
  const tokens = [
    'primary',
    'on-primary',
    'primary-container',
    'on-primary-container',
    'secondary',
    'on-secondary',
    'secondary-container',
    'on-secondary-container',
    'tertiary',
    'on-tertiary',
    'tertiary-container',
    'on-tertiary-container',
    'error',
    'on-error',
    'error-container',
    'on-error-container',
    'background',
    'on-background',
    'surface',
    'on-surface',
    'surface-variant',
    'on-surface-variant',
    'surface-container',
    'outline',
    'outline-variant',
  ]

  for (const token of tokens) {
    alvo.style.removeProperty(`--md-sys-color-${token}`)
  }
}