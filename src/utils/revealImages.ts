import { BOARD_IMAGE_W, BOARD_IMAGE_H } from './gameLogic'

export type RevealAsset = {
  image: string
  video: string | null
}

export const REVEAL_ASSETS: RevealAsset[] = [
  { image: '/reveal-01.jpg', video: '/reveal-01.mp4' },
  { image: '/reveal-02.jpg', video: '/reveal-02.mp4' },
  { image: '/reveal-03.jpg', video: '/reveal-03.mp4' },
  { image: '/reveal-04.jpg', video: '/reveal-04.mp4' },
  { image: '/reveal-05.jpg', video: null },
]

export function pickRandomAsset(last?: RevealAsset): RevealAsset {
  const list = REVEAL_ASSETS
  if (list.length <= 1) return list[0]
  if (last && Math.random() < 0.8) {
    const filtered = list.filter(a => a.image !== last.image)
    return filtered[Math.floor(Math.random() * filtered.length)]
  }
  return list[Math.floor(Math.random() * list.length)]
}

const cache = new Map<string, string>()
const loading = new Map<string, Promise<string>>()

export function loadRevealImage(src: string): Promise<string> {
  const hit = cache.get(src)
  if (hit) return Promise.resolve(hit)

  const existing = loading.get(src)
  if (existing) return existing

  const promise = new Promise<string>((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = BOARD_IMAGE_W
      canvas.height = BOARD_IMAGE_H
      canvas.getContext('2d')!.drawImage(img, 0, 0, BOARD_IMAGE_W, BOARD_IMAGE_H)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
      cache.set(src, dataUrl)
      resolve(dataUrl)
    }
    img.src = src
  })

  loading.set(src, promise)
  return promise
}
