import type { PieceShape } from '../utils/pieces'

type PiecePreviewProps = {
  piece: PieceShape
  selected?: boolean
  onClick?: () => void
  onPointerDown?: (e: React.PointerEvent) => void
  isDragging?: boolean
}

function PiecePreview({ piece, selected, onClick, onPointerDown, isDragging }: PiecePreviewProps) {
  const cols = piece.shape[0].length

  return (
    <div
      className={`piece-preview ${selected ? 'piece-selected' : ''} ${isDragging ? 'piece-dragging' : ''}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 28px)` }}
      onClick={onClick}
      onPointerDown={onPointerDown}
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
