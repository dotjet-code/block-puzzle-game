import type { PieceShape } from '../utils/pieces'
import PiecePreview from './PiecePreview'

type PieceSelectorProps = {
  pieces: (PieceShape | null)[]
  selectedIndex: number | null
  onSelect: (index: number) => void
}

function PieceSelector({ pieces, selectedIndex, onSelect }: PieceSelectorProps) {
  return (
    <div className="piece-selector">
      {pieces.map((piece, i) => (
        <div key={i} className="piece-slot">
          {piece ? (
            <PiecePreview
              piece={piece}
              selected={selectedIndex === i}
              onClick={() => onSelect(i)}
              onDragStart={() => onSelect(i)}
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
