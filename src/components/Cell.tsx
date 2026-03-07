import type { CellValue } from '../utils/gameLogic'

type CellProps = {
  row: number
  col: number
  value: CellValue
  clearing?: boolean
  preview?: 'valid' | 'invalid' | null
  previewColor?: string
  onClick?: () => void
  onMouseEnter?: () => void
}

function Cell({ row, col, value, clearing, preview, previewColor, onClick, onMouseEnter }: CellProps) {
  let style: React.CSSProperties | undefined
  let className = 'cell'

  if (value) {
    className += ' cell-filled'
    if (clearing) {
      className += ' cell-clearing'
    }
    style = { backgroundColor: value }
  } else if (preview === 'valid') {
    className += ' cell-preview-valid'
    style = { backgroundColor: previewColor, opacity: 0.4 }
  } else if (preview === 'invalid') {
    className += ' cell-preview-invalid'
  }

  return (
    <div
      className={className}
      style={style}
      data-row={row}
      data-col={col}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    />
  )
}

export default Cell
