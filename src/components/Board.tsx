import { type CellValue, BOARD_COLS, BOARD_ROWS, canPlace } from '../utils/gameLogic'
import type { PieceShape } from '../utils/pieces'
import Cell from './Cell'

type BoardProps = {
  grid: CellValue[][]
  onCellClick?: (row: number, col: number) => void
  hoveredCell: { row: number; col: number } | null
  onCellHover: (row: number, col: number) => void
  onBoardLeave: () => void
  selectedPiece: PieceShape | null
  clearingCells: Set<string>
  revealedCells: Set<string>
  revealImage: string | null
  clearingAll?: boolean
}

function getPreviewCells(
  grid: CellValue[][],
  piece: PieceShape,
  row: number,
  col: number,
): Map<string, 'valid' | 'invalid'> {
  const cells = new Map<string, 'valid' | 'invalid'>()
  const valid = canPlace(grid, piece, row, col)
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue
      const gr = row + r
      const gc = col + c
      if (gr >= 0 && gr < grid.length && gc >= 0 && gc < grid[0].length) {
        cells.set(`${gr}-${gc}`, valid ? 'valid' : 'invalid')
      }
    }
  }
  return cells
}

function Board({ grid, onCellClick, hoveredCell, onCellHover, onBoardLeave, selectedPiece, clearingCells, revealedCells, revealImage, clearingAll }: BoardProps) {
  const previewCells = hoveredCell && selectedPiece
    ? getPreviewCells(grid, selectedPiece, hoveredCell.row, hoveredCell.col)
    : null

  return (
    <div className={`board${clearingAll || (revealedCells.size >= BOARD_COLS * BOARD_ROWS) ? ' board-cleared' : ''}`} onMouseLeave={onBoardLeave}>
        {grid.map((row, r) =>
          row.map((value, c) => {
            const key = `${r}-${c}`
            const preview = previewCells?.get(key) ?? null
            return (
              <Cell
                key={key}
                row={r}
                col={c}
                value={value}
                clearing={clearingCells.has(key)}
                clearingAll={clearingAll && !!value}
                revealed={revealedCells.has(key)}
                revealImage={revealImage}
                preview={preview}
                previewColor={selectedPiece?.color}
                onClick={() => onCellClick?.(r, c)}
                onMouseEnter={() => onCellHover(r, c)}
              />
            )
          })
        )}
    </div>
  )
}

export default Board
