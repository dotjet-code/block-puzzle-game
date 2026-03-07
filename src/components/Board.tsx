import Cell from './Cell'

const BOARD_SIZE = 8

type BoardProps = {
  grid: boolean[][]
  onCellClick?: (row: number, col: number) => void
}

function Board({ grid, onCellClick }: BoardProps) {
  return (
    <div className="board">
      {grid.map((row, r) =>
        row.map((filled, c) => (
          <Cell
            key={`${r}-${c}`}
            filled={filled}
            onClick={() => onCellClick?.(r, c)}
          />
        ))
      )}
    </div>
  )
}

export default Board
export { BOARD_SIZE }
