import type { CellValue } from '../utils/gameLogic'

type CellProps = {
  value: CellValue
  onClick?: () => void
}

function Cell({ value, onClick }: CellProps) {
  return (
    <div
      className={`cell ${value ? 'cell-filled' : ''}`}
      style={value ? { backgroundColor: value } : undefined}
      onClick={onClick}
    />
  )
}

export default Cell
