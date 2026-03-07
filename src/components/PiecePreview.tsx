import type { PieceShape } from '../utils/pieces'

type PiecePreviewProps = {
  piece: PieceShape
  selected?: boolean
  onClick?: () => void
  onDragStart?: () => void
}

function PiecePreview({ piece, selected, onClick, onDragStart }: PiecePreviewProps) {
  const cols = piece.shape[0].length

  return (
    <div
      className={`piece-preview ${selected ? 'piece-selected' : ''}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 28px)` }}
      onClick={onClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        onDragStart?.()
      }}
    >
      {piece.shape.map((row, r) =>
        row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className="piece-cell"
            style={{
              backgroundColor: cell ? piece.color : 'transparent',
            }}
          />
        ))
      )}
    </div>
  )
}

export default PiecePreview
