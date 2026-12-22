import { Draggable } from '@hello-pangea/dnd'
import { LABEL_NAMES, PRIORITY_NAMES } from '../constants'
import { formatDue, isOverdue } from '../lib/dates'

export default function Card({ card, index, dimmed, onEdit }) {
  const overdue = isOverdue(card.due)
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={'kcard' + (dimmed ? ' dim' : '') + (snapshot.isDragging ? ' dragging' : '')}
          onClick={() => onEdit(card)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onEdit(card)
            }
          }}
        >
          <p className="card-title">{card.title}</p>
          <div className="meta">
            <span className={'tag ' + card.label}>{LABEL_NAMES[card.label] || card.label}</span>
            <span className={'pri ' + card.priority}>{PRIORITY_NAMES[card.priority] || card.priority}</span>
            {card.due && (
              <span className={overdue ? 'muted overdue' : 'muted'}>
                {overdue ? 'Overdue' : 'Due'}{' '}
                <time dateTime={card.due}>{formatDue(card.due)}</time>
              </span>
            )}
          </div>
          <span className="sr-only">
            {dimmed ? 'Hidden by the current filter. ' : ''}
            Press Enter to edit. Drag to move.
          </span>
        </article>
      )}
    </Draggable>
  )
}
