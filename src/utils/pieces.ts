export type PieceShape = {
  shape: number[][]
  color: string
}

const PIECES: PieceShape[] = [
  // I横
  { shape: [[1, 1, 1, 1]], color: '#4a90d9' },
  // I縦
  { shape: [[1], [1], [1], [1]], color: '#4a90d9' },
  // O (2x2)
  { shape: [[1, 1], [1, 1]], color: '#f5a623' },
  // L
  { shape: [[1, 0], [1, 0], [1, 1]], color: '#d0021b' },
  // T
  { shape: [[1, 1, 1], [0, 1, 0]], color: '#7b61ff' },
  // S
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#50e3c2' },
  // Z
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#e85d75' },
  // 単体
  { shape: [[1]], color: '#b8e986' },
  // 2x2 L
  { shape: [[1, 1], [1, 0]], color: '#f8e71c' },
  // I横3
  { shape: [[1, 1, 1]], color: '#9013fe' },
]

export function getRandomPieces(count: number): PieceShape[] {
  const result: PieceShape[] = []
  for (let i = 0; i < count; i++) {
    result.push(PIECES[Math.floor(Math.random() * PIECES.length)])
  }
  return result
}
