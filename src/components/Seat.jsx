export default function Seat({ seat, selected, onClick }) {
  return <button type="button" aria-label={`Seat ${seat}`} aria-pressed={selected}
    className={`seat ${selected ? 'selected' : ''}`} onClick={onClick}>{seat}</button>
}