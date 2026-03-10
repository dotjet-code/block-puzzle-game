import { type CellValue, CELL_PITCH, BOARD_IMAGE_W, BOARD_IMAGE_H } from '../utils/gameLogic'

type CellProps = {
  row: number
  col: number
  value: CellValue
  clearing?: boolean
  clearingAll?: boolean
  revealed?: boolean
  revealImage?: string | null
  preview?: 'valid' | 'invalid' | null
  previewColor?: string
  onClick?: () => void
  onMouseEnter?: () => void
}

function Cell({ row, col, value, clearing, clearingAll, revealed, revealImage, preview, previewColor, onClick, onMouseEnter }: CellProps) {
  let className = 'cell'
  let style: React.CSSProperties | undefined

  if (value) {
    className += ' cell-filled'
    if (clearing) className += ' cell-clearing'
    if (clearingAll) className += ' cell-clearing-all'
    style = { backgroundColor: value }
  } else if (revealed && revealImage) {
    className += ' cell-revealed'
    style = {
      backgroundImage: `url(${revealImage})`,
      backgroundSize: `${BOARD_IMAGE_W}px ${BOARD_IMAGE_H}px`,
      backgroundPosition: `${-col * CELL_PITCH}px ${-row * CELL_PITCH}px`,
    }
  } else {
    // Unrevealed empty cell: white panel
    className += ' cell-hidden'
  }

  // Preview overlay (works on any empty cell state)
  if (!value) {
    if (preview === 'valid') {
      className += ' cell-preview-valid'
      style = { ...style, '--preview-color': previewColor } as React.CSSProperties
    } else if (preview === 'invalid') {
      className += ' cell-preview-invalid'
    }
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
