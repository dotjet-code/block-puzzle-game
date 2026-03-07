import type { CellValue } from '../utils/gameLogic'
import Cell from './Cell'

const BOARD_SIZE = 8

type BoardProps = {
  grid: CellValue[][]
  onCellClick?: (row: number, col: number) => void
}

function Board({ grid, onCellClick }: BoardProps) {
  return (
    <div className="board">
      {grid.map((row, r) =>
        row.map((value, c) => (
          <Cell
            key={`${r}-${c}`}
            value={value}
            onClick={() => onCellClick?.(r, c)}
          />
        ))
      )}
    </div>
  )
}

export default Board
export { BOARD_SIZE }
