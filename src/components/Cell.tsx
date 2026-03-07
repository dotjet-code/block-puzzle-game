type CellProps = {
  filled: boolean
  onClick?: () => void
}

function Cell({ filled, onClick }: CellProps) {
  return (
    <div
      className={`cell ${filled ? 'cell-filled' : ''}`}
      onClick={onClick}
    />
  )
}

export default Cell
