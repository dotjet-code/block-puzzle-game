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

export function clearLines(grid: boolean[][]): boolean[][] {
  const rows = grid.length
  const cols = grid[0].length

  const fullRows: number[] = []
  const fullCols: number[] = []

  for (let r = 0; r < rows; r++) {
    if (grid[r].every(cell => cell)) fullRows.push(r)
  }

  for (let c = 0; c < cols; c++) {
    if (grid.every(row => row[c])) fullCols.push(c)
  }

  if (fullRows.length === 0 && fullCols.length === 0) return grid

  const newGrid = grid.map(r => [...r])

  for (const r of fullRows) {
    for (let c = 0; c < cols; c++) {
      newGrid[r][c] = false
    }
  }

  for (const c of fullCols) {
    for (let r = 0; r < rows; r++) {
      newGrid[r][c] = false
    }
  }

  return newGrid
}
