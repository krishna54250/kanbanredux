import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Droppable } from '@hello-pangea/dnd'
import { deleteColumn, renameColumn } from '../features/boardSlice'
import Card from './Card'

function ColumnTitle({ id, title }) {
  const dispatch = useDispatch()
  const inputRef = useRef(null)
  const [value, setValue] = useState(title)

  useEffect(() => {
    if (document.activeElement !== inputRef.current) setValue(title)
  }, [title])

  const revert = (input) => {
    if (input) input.value = title
    setValue(title)
  }

  const commit = (raw, input) => {
    const next = raw.trim()
    if (!next || next === title) {
      revert(input)
      return
    }
    setValue(next)
    dispatch(renameColumn({ id, title: next }))
  }

  return (
    <input
      ref={inputRef}
      className="title"
      value={value}
      aria-label={`Column name for ${title || 'untitled column'}`}
      title="Rename column"
      onChange={(event) => setValue(event.target.value)}
      onBlur={(event) => {
        if (event.currentTarget.dataset.revert === 'true') {
          delete event.currentTarget.dataset.revert
          revert(event.currentTarget)
          return
        }
        commit(event.currentTarget.value, event.currentTarget)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          event.currentTarget.blur()
        }
        if (event.key === 'Escape') {
          event.preventDefault()
          event.currentTarget.dataset.revert = 'true'
          event.currentTarget.blur()
        }
      }}
    />
  )
}

export default function Column({ columnId, filtering, cardMatches, onEdit, onAdd }) {
  const dispatch = useDispatch()
  const column = useSelector((state) => state.board.present.columns[columnId])
  const cards = useSelector((state) => state.board.present.cards)
  if (!column) return null

  const remove = () => {
    const name = column.title || 'this column'
    const count = column.cardIds.length
    const message = count
      ? `Delete "${name}" and its ${count} ${count === 1 ? 'card' : 'cards'}?`
      : `Delete "${name}"?`
    if (window.confirm(message)) dispatch(deleteColumn(columnId))
  }

  return (
    <section className="col" aria-labelledby={`column-${columnId}-name`}>
      <div className="colhead">
        <h2 className="sr-only" id={`column-${columnId}-name`}>{column.title || 'Untitled column'}</h2>
        <ColumnTitle id={columnId} title={column.title} />
        <span className="count" aria-label={`${column.cardIds.length} ${column.cardIds.length === 1 ? 'card' : 'cards'}`}>
          {column.cardIds.length}
        </span>
        <button
          type="button"
          className="ghost sm"
          title="Delete column"
          aria-label={`Delete column ${column.title || ''}`.trim()}
          onClick={remove}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={'drop' + (snapshot.isDraggingOver ? ' over' : '')}
          >
            {column.cardIds.length === 0 && !snapshot.isDraggingOver && (
              <p className="empty">No cards yet</p>
            )}
            {column.cardIds.map((id, index) => {
              const card = cards[id]
              if (!card) return null
              return (
                <Card
                  key={id}
                  card={card}
                  index={index}
                  dimmed={filtering && !cardMatches(card)}
                  onEdit={onEdit}
                />
              )
            })}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      <button type="button" className="add" onClick={onAdd} aria-label={`Add a card to ${column.title || 'this column'}`}>
        + Add card
      </button>
    </section>
  )
}
