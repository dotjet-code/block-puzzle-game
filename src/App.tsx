import { useState } from 'react'
import Board, { BOARD_SIZE } from './components/Board'
import PieceSelector from './components/PieceSelector'
import { getRandomPieces, type PieceShape } from './utils/pieces'
import { canPlace, placePiece, clearLines, countPieceBlocks } from './utils/gameLogic'
import './App.css'

function createEmptyGrid(): boolean[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => false)
  )
}

function App() {
  const [grid, setGrid] = useState(createEmptyGrid)
  const [pieces, setPieces] = useState<(PieceShape | null)[]>(() => getRandomPieces(3))
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [score, setScore] = useState(0)

  function handleSelect(index: number) {
    setSelectedIndex(prev => (prev === index ? null : index))
  }

  function handleCellClick(row: number, col: number) {
    if (selectedIndex === null) return
    const piece = pieces[selectedIndex]
    if (!piece) return

    if (!canPlace(grid, piece, row, col)) return

    const placed = placePiece(grid, piece, row, col)
    const { grid: newGrid, linesCleared } = clearLines(placed)
    setGrid(newGrid)

    const blockPoints = countPieceBlocks(piece)
    const linePoints = linesCleared * 10
    setScore(prev => prev + blockPoints + linePoints)

    const newPieces = [...pieces]
    newPieces[selectedIndex] = null
    setPieces(newPieces)
    setSelectedIndex(null)

    if (newPieces.every(p => p === null)) {
      setPieces(getRandomPieces(3))
    }
  }

  return (
    <div className="app">
      <h1>Block Puzzle</h1>
      <div className="score">Score: {score}</div>
      <Board grid={grid} onCellClick={handleCellClick} />
      <PieceSelector
        pieces={pieces}
        selectedIndex={selectedIndex}
        onSelect={handleSelect}
      />
    </div>
  )
}

export default App
