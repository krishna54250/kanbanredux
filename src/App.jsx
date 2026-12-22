import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { DragDropContext } from '@hello-pangea/dnd'
import { addCard, deleteCard, moveCard, redo, undo, updateCard } from './features/boardSlice'
import { setLabel, setSearch, toggleDark } from './features/uiSlice'
import { FILTER_LABELS, LABEL_NAMES } from './constants'
import AddColumn from './components/AddColumn'
import CardForm from './components/CardForm'
import Column from './components/Column'

function isTypingTarget(element) {
  if (!(element instanceof HTMLElement)) return false
  const tag = element.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable
}

function cardMatchesFilters(card, query, label) {
  return card.title.toLowerCase().includes(query) && (label === 'all' || card.label === label)
}

export default function App() {
  const dispatch = useDispatch()
  const { past, present: board, future } = useSelector((state) => state.board)
  const { search, label, dark, saveError } = useSelector((state) => state.ui)
  const [form, setForm] = useState(null)
  const ignoreClick = useRef(false)
  const returnFocus = useRef(null)

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', dark ? '#12161c' : '#2457c5')
  }, [dark])

  useEffect(() => {
    const onKey = (event) => {
      const key = event.key.toLowerCase()
      const shortcut = (event.metaKey || event.ctrlKey) && (key === 'z' || key === 'y')
      if (!shortcut || event.altKey) return
      if (isTypingTarget(document.activeElement) || document.querySelector('[role="dialog"]')) return
      event.preventDefault()
      dispatch((key === 'y' || event.shiftKey) ? redo() : undo())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])

  const openForm = (next) => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setForm(next)
  }

  const closeForm = () => {
    setForm(null)
    const target = returnFocus.current
    window.requestAnimationFrame(() => {
      if (target instanceof HTMLElement) target.focus()
    })
  }

  const onDragEnd = ({ source, destination }) => {
    ignoreClick.current = true
    window.setTimeout(() => { ignoreClick.current = false }, 0)
    if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index)) return
    dispatch(moveCard({
      from: { columnId: source.droppableId, index: source.index },
      to: { columnId: destination.droppableId, index: destination.index },
    }))
  }

  const query = search.trim().toLowerCase()
  const filtering = query !== '' || label !== 'all'
  const cardMatches = (card) => cardMatchesFilters(card, query, label)

  const matchCount = useMemo(() => {
    if (!filtering) return 0
    return Object.values(board.cards).filter((card) => cardMatchesFilters(card, query, label)).length
  }, [board.cards, filtering, label, query])

  const editCard = (card) => {
    if (ignoreClick.current) return
    openForm({ card })
  }

  return (
    <>
      <a className="skip" href="#board">Skip to board</a>
      <header className="top">
        <div className="top-row">
          <h1>Kanban Board</h1>
          <div className="tools">
            <label className="field grow">
              <span className="sr-only">Search cards</span>
              <input
                type="search"
                placeholder="Search cards"
                value={search}
                onChange={(event) => dispatch(setSearch(event.target.value))}
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span className="sr-only">Filter by label</span>
              <select value={label} onChange={(event) => dispatch(setLabel(event.target.value))}>
                {FILTER_LABELS.map((item) => <option key={item} value={item}>{LABEL_NAMES[item]}</option>)}
              </select>
            </label>
            <button type="button" className="ghost" disabled={!past.length} onClick={() => dispatch(undo())}>Undo</button>
            <button type="button" className="ghost" disabled={!future.length} onClick={() => dispatch(redo())}>Redo</button>
            <button type="button" className="ghost" aria-pressed={dark} onClick={() => dispatch(toggleDark())}>
              {dark ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </div>
        {saveError && (
          <p className="save-error" role="status">
            This browser could not save the board. Your changes stay on this page until you close the tab.
          </p>
        )}
        {filtering && (
          <p className="filter-status" aria-live="polite">
            {matchCount === 0
              ? 'No cards match your filters. Other cards stay on the board, dimmed.'
              : `${matchCount} ${matchCount === 1 ? 'card matches' : 'cards match'} your filters. Other cards are dimmed.`}
          </p>
        )}
      </header>
      <main id="board" tabIndex={-1}>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="board">
            {board.columnOrder.length === 0 && <p className="empty-board">This board has no columns yet.</p>}
            {board.columnOrder.map((columnId) => (
              <Column
                key={columnId}
                columnId={columnId}
                filtering={filtering}
                cardMatches={cardMatches}
                onEdit={editCard}
                onAdd={() => openForm({ columnId })}
              />
            ))}
            <AddColumn />
          </div>
        </DragDropContext>
      </main>
      {form?.columnId && <CardForm onClose={closeForm} onSave={(data) => dispatch(addCard(form.columnId, data))} />}
      {form?.card && (
        <CardForm
          initial={form.card}
          onClose={closeForm}
          onSave={(data) => dispatch(updateCard({ id: form.card.id, changes: data }))}
          onDelete={() => dispatch(deleteCard(form.card.id))}
        />
      )}
    </>
  )
}
