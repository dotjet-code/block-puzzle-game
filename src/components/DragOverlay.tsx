import type { PieceShape } from '../utils/pieces'

type DragOverlayProps = {
  piece: PieceShape
  x: number
  y: number
}

function DragOverlay({ piece, x, y }: DragOverlayProps) {
  const cols = piece.shape[0].length
  const cellSize = 48
  const gap = 2
  const width = cols * cellSize + (cols - 1) * gap
  const rows = piece.shape.length
  const height = rows * cellSize + (rows - 1) * gap

  return (
    <div
      className="drag-overlay"
      style={{
        left: x - (Math.floor(cols / 2) + 0.5) * (cellSize + gap) + gap / 2,
        top: y - (Math.floor(rows / 2) + 0.5) * (cellSize + gap) + gap / 2,
        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        gap: `${gap}px`,
      }}
    >
      {piece.shape.map((row, r) =>
        row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className="drag-overlay-cell"
            style={{
              width: cellSize,
              height: cellSize,
              backgroundColor: cell ? piece.color : 'transparent',
              opacity: cell ? 0.8 : 0,
            }}
          />
        ))
      )}
    </div>
  )
}

export default DragOverlay
