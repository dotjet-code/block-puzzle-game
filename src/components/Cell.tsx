import type { CellValue } from '../utils/gameLogic'

type CellProps = {
  value: CellValue
  preview?: 'valid' | 'invalid' | null
  previewColor?: string
  onClick?: () => void
  onMouseEnter?: () => void
  onDrop?: () => void
}

function Cell({ value, preview, previewColor, onClick, onMouseEnter, onDrop }: CellProps) {
  let style: React.CSSProperties | undefined
  let className = 'cell'

  if (value) {
    className += ' cell-filled'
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
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
      }}
      onDragEnter={(e) => {
        e.preventDefault()
        onMouseEnter?.()
      }}
      onDrop={(e) => {
        e.preventDefault()
        onDrop?.()
      }}
    />
  )
}

export default Cell
