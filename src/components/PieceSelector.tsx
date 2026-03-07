import type { PieceShape } from '../utils/pieces'
import PiecePreview from './PiecePreview'

type PieceSelectorProps = {
  pieces: (PieceShape | null)[]
  selectedIndex: number | null
  draggingIndex: number | null
  onSelect: (index: number) => void
  onDragStart: (index: number, e: React.PointerEvent) => void
}

function PieceSelector({ pieces, selectedIndex, draggingIndex, onSelect, onDragStart }: PieceSelectorProps) {
  return (
    <div className="piece-selector">
      {pieces.map((piece, i) => (
        <div key={i} className="piece-slot">
          {piece ? (
            <PiecePreview
              piece={piece}
              selected={selectedIndex === i}
              isDragging={draggingIndex === i}
              onClick={() => onSelect(i)}
              onPointerDown={(e) => onDragStart(i, e)}
            />
          ) : (
            <div className="piece-empty" />
          )}
        </div>
      ))}
    </div>
  )
}

export default PieceSelector
