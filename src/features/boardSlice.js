import { createSlice, nanoid } from '@reduxjs/toolkit'

// Normalized state: cards and columns are looked up by id; columns hold ordered cardIds.
export const initialBoard = {
  cards: {
    a1: { id: 'a1', title: 'Plan the sprint', label: 'work', priority: 'high', due: '' },
    a2: { id: 'a2', title: 'Buy groceries', label: 'personal', priority: 'low', due: '' },
  },
  columns: {
    todo: { id: 'todo', title: 'To do', cardIds: ['a1', 'a2'] },
    doing: { id: 'doing', title: 'In progress', cardIds: [] },
    done: { id: 'done', title: 'Done', cardIds: [] },
  },
  columnOrder: ['todo', 'doing', 'done'],
}

const slice = createSlice({
  name: 'board',
  initialState: initialBoard,
  reducers: {
    addCard: {
      reducer: (s, { payload: { columnId, card } }) => {
        if (!card.title || !s.columns[columnId]) return
        s.cards[card.id] = card
        s.columns[columnId].cardIds.push(card.id)
      },
      prepare: (columnId, data = {}) => ({
        payload: {
          columnId,
          card: { ...data, title: String(data.title ?? '').trim(), id: nanoid() },
        },
      }),
    },
    updateCard: (s, { payload: { id, changes } }) => {
      if (!s.cards[id] || !changes) return
      const rest = { ...changes }
      delete rest.id
      if (typeof rest.title === 'string') rest.title = rest.title.trim()
      if (!rest.title) delete rest.title
      Object.assign(s.cards[id], rest)
    },
    deleteCard: (s, { payload: id }) => {
      delete s.cards[id]
      Object.values(s.columns).forEach((c) => { c.cardIds = c.cardIds.filter((x) => x !== id) })
    },
    moveCard: (s, { payload: { from, to } }) => {
      const [id] = s.columns[from.columnId].cardIds.splice(from.index, 1)
      s.columns[to.columnId].cardIds.splice(to.index, 0, id)
    },
    addColumn: {
      reducer: (s, { payload: { id, title } }) => {
        const next = typeof title === 'string' ? title.trim() : ''
        if (!next) return
        s.columns[id] = { id, title: next, cardIds: [] }
        s.columnOrder.push(id)
      },
      prepare: (title) => ({ payload: { id: nanoid(), title } }),
    },
    renameColumn: (s, { payload: { id, title } }) => {
      const column = s.columns[id]
      const next = typeof title === 'string' ? title.trim() : ''
      if (!column || !next) return
      column.title = next
    },
    deleteColumn: (s, { payload: id }) => {
      s.columns[id].cardIds.forEach((c) => delete s.cards[c])
      delete s.columns[id]
      s.columnOrder = s.columnOrder.filter((x) => x !== id)
    },
  },
})
export const { addCard, updateCard, deleteCard, moveCard, addColumn, renameColumn, deleteColumn } = slice.actions

// Undo/redo: a higher-order reducer that keeps past/future snapshots of the board.
export const undo = () => ({ type: 'board/undo' })
export const redo = () => ({ type: 'board/redo' })
export function undoable(reducer, limit = 50) {
  return (state, action) => {
    if (!state) return { past: [], present: reducer(undefined, action), future: [] }
    const { past, present, future } = state
    if (action.type === 'board/undo') {
      return past.length ? { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] } : state
    }
    if (action.type === 'board/redo') {
      return future.length ? { past: [...past, present], present: future[0], future: future.slice(1) } : state
    }
    const next = reducer(present, action)
    if (next === present) return state
    return { past: [...past, present].slice(-limit), present: next, future: [] }
  }
}
export default slice.reducer
