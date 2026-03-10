import { useState, useEffect, useCallback, useRef } from 'react'
import Board from './components/Board'
import { BOARD_COLS, BOARD_ROWS } from './utils/gameLogic'
import PieceSelector from './components/PieceSelector'
import DragOverlay from './components/DragOverlay'
import { getRandomPieces, type PieceShape } from './utils/pieces'
import { canPlace, placePiece, clearLines, getClearingCells, countPieceBlocks, isGameOver } from './utils/gameLogic'
import { playPlace, playClear, playInvalid, playGameOver, playClearVoice, setMuted } from './utils/sound'
import { loadRevealImage, pickRandomAsset, type RevealAsset } from './utils/revealImages'
import './App.css'

const CLEAR_ANIM_MS = 250
const TOTAL_CELLS = BOARD_COLS * BOARD_ROWS

function createEmptyGrid(): (string | null)[][] {
  return Array.from({ length: BOARD_ROWS }, () =>
    new Array<string | null>(BOARD_COLS).fill(null)
  )
}

function getCellFromPoint(x: number, y: number): { row: number; col: number } | null {
  const el = document.elementFromPoint(x, y)
  if (!el) return null
  const row = el.getAttribute('data-row')
  const col = el.getAttribute('data-col')
  if (row === null || col === null) return null
  return { row: parseInt(row), col: parseInt(col) }
}

function App() {
  const [grid, setGrid] = useState(createEmptyGrid)
  const [pieces, setPieces] = useState<(PieceShape | null)[]>(() => getRandomPieces(3))
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const [clearingCells, setClearingCells] = useState<Set<string>>(new Set())
  const [revealedCells, setRevealedCells] = useState<Set<string>>(new Set())
  const [revealAsset, setRevealAsset] = useState<RevealAsset>(pickRandomAsset)
  const [revealImage, setRevealImage] = useState<string | null>(null)
  const [cleared, setCleared] = useState(false)
  const [showClearUI, setShowClearUI] = useState(false)
  const [clearingAll, setClearingAll] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const isClearing = clearingCells.size > 0

  // Drag state
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)
  const isDragging = draggingIndex !== null
  const draggingPiece = draggingIndex !== null ? pieces[draggingIndex] : null

  const stateRef = useRef({ grid, pieces, draggingIndex, hoveredCell })
  stateRef.current = { grid, pieces, draggingIndex, hoveredCell }

  const selectedPiece = isDragging
    ? draggingPiece
    : selectedIndex !== null ? pieces[selectedIndex] : null

  function doPlace(pieceIndex: number, row: number, col: number) {
    const piece = stateRef.current.pieces[pieceIndex]
    if (!piece) return
    if (!canPlace(stateRef.current.grid, piece, row, col)) return

    const placed = placePiece(stateRef.current.grid, piece, row, col)
    const cellsToClr = getClearingCells(placed)

    // Update pieces immediately
    const newPieces = [...stateRef.current.pieces]
    newPieces[pieceIndex] = null
    setPieces(newPieces)
    setSelectedIndex(null)
    setHoveredCell(null)

    const nextPieces = newPieces.every(p => p === null) ? getRandomPieces(3) : newPieces
    if (nextPieces !== newPieces) {
      setPieces(nextPieces)
    }

    if (cellsToClr.size > 0) {
      // Phase 1: show placed grid with clearing animation
      setGrid(placed)
      setClearingCells(cellsToClr)
      playClear()

      // Count lines for score
      const { linesCleared: actualLines } = clearLines(placed)
      const blockPoints = countPieceBlocks(piece)
      const linePoints = actualLines * 10
      setScore(prev => prev + blockPoints + linePoints)

      // Phase 2: after animation, actually clear and reveal
      setTimeout(() => {
        const { grid: clearedGrid } = clearLines(placed)
        setGrid(clearedGrid)
        setRevealedCells(prev => {
          const next = new Set(prev)
          cellsToClr.forEach(c => next.add(c))
          // Check for full reveal (clear!)
          if (next.size >= TOTAL_CELLS) {
            triggerClear(clearedGrid)
          } else if (isGameOver(clearedGrid, nextPieces)) {
            setGameOver(true)
            setTimeout(playGameOver, 300)
          }
          return next
        })
        setClearingCells(new Set())
      }, CLEAR_ANIM_MS)
    } else {
      // No lines to clear
      setGrid(placed)
      playPlace()

      const blockPoints = countPieceBlocks(piece)
      setScore(prev => prev + blockPoints)

      if (isGameOver(placed, nextPieces)) {
        setGameOver(true)
        setTimeout(playGameOver, 300)
      }
    }
  }

  function triggerClear(currentGrid: (string | null)[][]) {
    const hasBlocks = currentGrid.some(row => row.some(v => v !== null))
    if (hasBlocks) {
      setClearingAll(true)
      playClear()
      setTimeout(() => {
        setGrid(createEmptyGrid())
        setClearingAll(false)
        setCleared(true)
        playClearVoice()
        setTimeout(() => setShowClearUI(true), 1000)
        if (revealAsset.video) setTimeout(() => setShowVideo(true), 1500)
      }, 500)
    } else {
      setCleared(true)
      playClearVoice()
      setTimeout(() => setShowClearUI(true), 1000)
      if (revealAsset.video) setTimeout(() => setShowVideo(true), 1500)
    }
  }

  function handleSelect(index: number) {
    if (gameOver || cleared || isClearing) return
    setSelectedIndex(prev => (prev === index ? null : index))
  }

  function handleCellClick(row: number, col: number) {
    if (gameOver || cleared || isDragging || isClearing) return
    if (selectedIndex === null) return
    const piece = pieces[selectedIndex]
    if (!piece) return
    const r = row - Math.floor(piece.shape.length / 2)
    const c = col - Math.floor(piece.shape[0].length / 2)
    if (!canPlace(grid, piece, r, c)) {
      playInvalid()
      return
    }
    doPlace(selectedIndex, r, c)
  }

  function handleDragStart(index: number, e: React.PointerEvent) {
    if (gameOver || cleared || isClearing) return
    e.preventDefault()
    setDraggingIndex(index)
    setSelectedIndex(null)
    setDragPos({ x: e.clientX, y: e.clientY })
  }

  const handlePointerMove = useCallback((e: PointerEvent) => {
    setDragPos({ x: e.clientX, y: e.clientY })
    const cell = getCellFromPoint(e.clientX, e.clientY)
    if (cell) {
      const piece = stateRef.current.pieces[stateRef.current.draggingIndex!]
      if (piece) {
        cell.row -= Math.floor(piece.shape.length / 2)
        cell.col -= Math.floor(piece.shape[0].length / 2)
      }
    }
    setHoveredCell(cell)
  }, [])

  const handlePointerUp = useCallback((e: PointerEvent) => {
    const { draggingIndex: di, hoveredCell: hc, grid: g, pieces: p } = stateRef.current
    if (di === null) return

    const rawCell = getCellFromPoint(e.clientX, e.clientY)
    const piece = p[di]
    let target = rawCell || hc
    if (target && piece && rawCell) {
      target = {
        row: rawCell.row - Math.floor(piece.shape.length / 2),
        col: rawCell.col - Math.floor(piece.shape[0].length / 2),
      }
    }

    if (target && piece && canPlace(g, piece, target.row, target.col)) {
      doPlace(di, target.row, target.col)
    } else if (target && piece) {
      playInvalid()
    }

    setDraggingIndex(null)
    setDragPos(null)
    setHoveredCell(null)
  }, [])

  useEffect(() => {
    if (!isDragging) return
    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', handlePointerUp)
    return () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
    }
  }, [isDragging, handlePointerMove, handlePointerUp])

  useEffect(() => {
    setRevealImage(null)
    loadRevealImage(revealAsset.image).then(setRevealImage)
  }, [revealAsset])

  function handleToggleSound() {
    const next = !soundOn
    setSoundOn(next)
    setMuted(!next)
  }

  function handleRestart() {
    setGrid(createEmptyGrid())
    setPieces(getRandomPieces(3))
    setSelectedIndex(null)
    setScore(0)
    setGameOver(false)
    setCleared(false)
    setShowClearUI(false)
    setShowVideo(false)
    setClearingAll(false)
    setHoveredCell(null)
    setDraggingIndex(null)
    setDragPos(null)
    setClearingCells(new Set())
    setRevealedCells(new Set())
    setRevealAsset(prev => pickRandomAsset(prev))
  }

  return (
    <div className="app">
      <div className="header">
        <h1>Block Puzzle</h1>
        <button className="sound-toggle" onClick={handleToggleSound}>
          {soundOn ? 'Sound ON' : 'Sound OFF'}
        </button>
      </div>
      <div className="score-row">
        <span className="score">Score: {score}</span>
        {showClearUI && <span className="clear-badge">CLEAR!</span>}
        {showClearUI && <button className="clear-restart" onClick={handleRestart}>Next Photo</button>}
      </div>
      <div className="board-wrapper">
        <Board
          grid={grid}
          onCellClick={handleCellClick}
          hoveredCell={hoveredCell}
          onCellHover={(r, c) => {
            if (isDragging) return
            const p = selectedPiece
            const offR = p ? Math.floor(p.shape.length / 2) : 0
            const offC = p ? Math.floor(p.shape[0].length / 2) : 0
            setHoveredCell({ row: r - offR, col: c - offC })
          }}
          onBoardLeave={() => { if (!isDragging) setHoveredCell(null) }}
          selectedPiece={selectedPiece ?? null}
          clearingCells={clearingCells}
          revealedCells={revealedCells}
          revealImage={revealImage}
          clearingAll={clearingAll}
        />
        {showVideo && revealAsset.video && (
          <video
            className="reveal-video"
            src={revealAsset.video}
            autoPlay
            playsInline
            muted
          />
        )}
      </div>
      <PieceSelector
        pieces={pieces}
        selectedIndex={selectedIndex}
        draggingIndex={draggingIndex}
        onSelect={handleSelect}
        onDragStart={handleDragStart}
      />
      {isDragging && dragPos && draggingPiece && (
        <DragOverlay piece={draggingPiece} x={dragPos.x} y={dragPos.y} />
      )}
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
