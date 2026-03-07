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

export type ClearResult = {
  grid: boolean[][]
  linesCleared: number
}

export function clearLines(grid: boolean[][]): ClearResult {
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

  const linesCleared = fullRows.length + fullCols.length

  if (linesCleared === 0) return { grid, linesCleared: 0 }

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

  return { grid: newGrid, linesCleared }
}

export function countPieceBlocks(piece: PieceShape): number {
  return piece.shape.reduce(
    (sum, row) => sum + row.reduce((s, cell) => s + cell, 0),
    0,
  )
}

export function canPlaceAnywhere(grid: boolean[][], piece: PieceShape): boolean {
  const rows = grid.length
  const cols = grid[0].length
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (canPlace(grid, piece, r, c)) return true
    }
  }
  return false
}

export function isGameOver(grid: boolean[][], pieces: (PieceShape | null)[]): boolean {
  return pieces.every(piece => piece === null || !canPlaceAnywhere(grid, piece))
}
