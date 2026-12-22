import { useEffect, useId, useRef, useState } from 'react'
import { LABEL_NAMES, LABELS, PRIORITIES, PRIORITY_NAMES } from '../constants'

const EMPTY = { title: '', label: 'work', priority: 'medium', due: '' }

export default function CardForm({ initial, onSave, onClose, onDelete }) {
  const [fields, setFields] = useState(() => (
    initial
      ? { title: initial.title, label: initial.label, priority: initial.priority, due: initial.due || '' }
      : EMPTY
  ))
  const [error, setError] = useState('')
  const titleId = useId()
  const errorId = useId()
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const dialog = dialogRef.current
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !dialog) return
      const items = [...dialog.querySelectorAll('button, input, select, textarea')].filter((el) => !el.disabled)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const set = (key) => (event) => {
    setFields((current) => ({ ...current, [key]: event.target.value }))
    if (key === 'title') setError('')
  }

  const submit = (event) => {
    event.preventDefault()
    const title = fields.title.trim()
    if (!title) {
      setError('Enter a title.')
      titleRef.current?.focus()
      return
    }
    onSave({ title, label: fields.label, priority: fields.priority, due: fields.due })
    onClose()
  }

  const remove = () => {
    if (!window.confirm('Delete this card?')) return
    onDelete()
    onClose()
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
      >
        <h2 id={titleId}>{initial ? 'Edit card' : 'New card'}</h2>
        <label>
          Title
          <input
            ref={titleRef}
            autoFocus
            value={fields.title}
            onChange={set('title')}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            autoComplete="off"
          />
        </label>
        {error && <p id={errorId} className="form-error" role="alert">{error}</p>}
        <label>
          Label
          <select value={fields.label} onChange={set('label')}>
            {LABELS.map((item) => <option key={item} value={item}>{LABEL_NAMES[item]}</option>)}
          </select>
        </label>
        <label>
          Priority
          <select value={fields.priority} onChange={set('priority')}>
            {PRIORITIES.map((item) => <option key={item} value={item}>{PRIORITY_NAMES[item]}</option>)}
          </select>
        </label>
        <label>
          Due date
          <input type="date" value={fields.due} onChange={set('due')} />
        </label>
        <div className="row">
          {onDelete
            ? <button type="button" className="danger" onClick={remove}>Delete card</button>
            : <span />}
          <span className="actions">
            <button type="button" className="ghost" onClick={onClose}>Cancel</button>
            <button type="submit">Save card</button>
          </span>
        </div>
      </form>
    </div>
  )
}
