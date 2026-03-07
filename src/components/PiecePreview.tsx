import type { PieceShape } from '../utils/pieces'

type PiecePreviewProps = {
  piece: PieceShape
  selected?: boolean
  onClick?: () => void
}

function PiecePreview({ piece, selected, onClick }: PiecePreviewProps) {
  const cols = piece.shape[0].length

  return (
    <div
      className={`piece-preview ${selected ? 'piece-selected' : ''}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 28px)` }}
      onClick={onClick}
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
