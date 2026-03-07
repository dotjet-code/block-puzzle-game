import { useState } from 'react'
import Board, { BOARD_SIZE } from './components/Board'
import PieceSelector from './components/PieceSelector'
import { getRandomPieces, type PieceShape } from './utils/pieces'
import { canPlace, placePiece, clearLines, countPieceBlocks, isGameOver } from './utils/gameLogic'
import './App.css'

function createEmptyGrid(): (string | null)[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    new Array<string | null>(BOARD_SIZE).fill(null)
  )
}

function App() {
  const [grid, setGrid] = useState(createEmptyGrid)
  const [pieces, setPieces] = useState<(PieceShape | null)[]>(() => getRandomPieces(3))
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null)

  const selectedPiece = selectedIndex !== null ? pieces[selectedIndex] : null

  function handleSelect(index: number) {
    if (gameOver) return
    setSelectedIndex(prev => (prev === index ? null : index))
  }

  function handleCellClick(row: number, col: number) {
    if (gameOver) return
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
    setHoveredCell(null)

    const nextPieces = newPieces.every(p => p === null) ? getRandomPieces(3) : newPieces
    if (nextPieces !== newPieces) {
      setPieces(nextPieces)
    }

    if (isGameOver(newGrid, nextPieces)) {
      setGameOver(true)
    }
  }

  function handleRestart() {
    setGrid(createEmptyGrid())
    setPieces(getRandomPieces(3))
    setSelectedIndex(null)
    setScore(0)
    setGameOver(false)
    setHoveredCell(null)
  }

  return (
    <div className="app">
      <h1>Block Puzzle</h1>
      <div className="score">Score: {score}</div>
      <Board
        grid={grid}
        onCellClick={handleCellClick}
        hoveredCell={hoveredCell}
        onCellHover={(r, c) => setHoveredCell({ row: r, col: c })}
        onBoardLeave={() => setHoveredCell(null)}
        selectedPiece={selectedPiece ?? null}
      />
      <PieceSelector
        pieces={pieces}
        selectedIndex={selectedIndex}
        onSelect={handleSelect}
      />
      {gameOver && (
        <div className="game-over-overlay">
          <div className="game-over-dialog">
            <h2>Game Over</h2>
            <p>Score: {score}</p>
            <button onClick={handleRestart}>Restart</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
