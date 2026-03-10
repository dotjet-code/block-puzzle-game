import type { PieceShape } from './pieces'

export const BOARD_COLS = 7
export const BOARD_ROWS = 12
export const CELL_SIZE = 48
export const CELL_GAP = 2
export const BOARD_IMAGE_W = BOARD_COLS * CELL_SIZE + (BOARD_COLS - 1) * CELL_GAP // 348
export const BOARD_IMAGE_H = BOARD_ROWS * CELL_SIZE + (BOARD_ROWS - 1) * CELL_GAP // 598
export const CELL_PITCH = CELL_SIZE + CELL_GAP // 50

export type CellValue = string | null

export function canPlace(
  grid: CellValue[][],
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
  grid: CellValue[][],
  piece: PieceShape,
  row: number,
  col: number,
): CellValue[][] {
  const newGrid = grid.map(r => [...r])
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c]) {
        newGrid[row + r][col + c] = piece.color
      }
    }
  }
  return newGrid
}

export type ClearResult = {
  grid: CellValue[][]
  linesCleared: number
}

export function clearLines(grid: CellValue[][]): ClearResult {
  const rows = grid.length
  const cols = grid[0].length

  const fullRows: number[] = []
  const fullCols: number[] = []

  for (let r = 0; r < rows; r++) {
    if (grid[r].every(cell => cell !== null)) fullRows.push(r)
  }

  for (let c = 0; c < cols; c++) {
    if (grid.every(row => row[c] !== null)) fullCols.push(c)
  }

  const linesCleared = fullRows.length + fullCols.length

  if (linesCleared === 0) return { grid, linesCleared: 0 }

  const newGrid = grid.map(r => [...r])

  for (const r of fullRows) {
    for (let c = 0; c < cols; c++) {
      newGrid[r][c] = null
    }
  }

  for (const c of fullCols) {
    for (let r = 0; r < rows; r++) {
      newGrid[r][c] = null
    }
  }

  return { grid: newGrid, linesCleared }
}

export function getClearingCells(grid: CellValue[][]): Set<string> {
  const rows = grid.length
  const cols = grid[0].length
  const cells = new Set<string>()

  for (let r = 0; r < rows; r++) {
    if (grid[r].every(cell => cell !== null)) {
      for (let c = 0; c < cols; c++) cells.add(`${r}-${c}`)
    }
  }

  for (let c = 0; c < cols; c++) {
    if (grid.every(row => row[c] !== null)) {
      for (let r = 0; r < rows; r++) cells.add(`${r}-${c}`)
    }
  }

  return cells
}

export function countPieceBlocks(piece: PieceShape): number {
  return piece.shape.reduce(
    (sum, row) => sum + row.reduce((s, cell) => s + cell, 0),
    0,
  )
}

export function canPlaceAnywhere(grid: CellValue[][], piece: PieceShape): boolean {
  const rows = grid.length
  const cols = grid[0].length
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (canPlace(grid, piece, r, c)) return true
    }
  }
  return false
}

export function isGameOver(grid: CellValue[][], pieces: (PieceShape | null)[]): boolean {
  return pieces.every(piece => piece === null || !canPlaceAnywhere(grid, piece))
}
