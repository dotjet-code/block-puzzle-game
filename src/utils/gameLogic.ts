import type { PieceShape } from './pieces'

export function canPlace(
  grid: boolean[][],
  piece: PieceShape,
  row: number,
  col: number,
): boolean {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue
      const gr = row + r
      const gc = col + c
      if (gr < 0 || gr >= grid.length || gc < 0 || gc >= grid[0].length) return false
      if (grid[gr][gc]) return false
    }
  }
  return true
}

export function placePiece(
  grid: boolean[][],
  piece: PieceShape,
  row: number,
  col: number,
): boolean[][] {
  const newGrid = grid.map(r => [...r])
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c]) {
        newGrid[row + r][col + c] = true
      }
    }
  }
  return newGrid
}
