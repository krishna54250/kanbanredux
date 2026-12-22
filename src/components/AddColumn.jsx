import { useId, useState } from 'react'
import { useDispatch } from 'react-redux'
import { addColumn } from '../features/boardSlice'

export default function AddColumn() {
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const errorId = useId()

  const cancel = () => {
    setOpen(false)
    setName('')
    setError('')
  }

  const submit = (event) => {
    event.preventDefault()
    const title = name.trim()
    if (!title) {
      setError('Enter a column name.')
      return
    }
    dispatch(addColumn(title))
    cancel()
  }

  if (!open) {
    return (
      <button type="button" className="newcol" onClick={() => setOpen(true)}>
        + Add column
      </button>
    )
  }

  return (
    <form className="newcol" onSubmit={submit}>
      <label>
        Column name
        <input
          autoFocus
          value={name}
          onChange={(event) => { setName(event.target.value); setError('') }}
          onKeyDown={(event) => { if (event.key === 'Escape') cancel() }}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
        />
      </label>
      {error && <p id={errorId} className="form-error" role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="ghost" onClick={cancel}>Cancel</button>
        <button type="submit">Add</button>
      </div>
    </form>
  )
}
