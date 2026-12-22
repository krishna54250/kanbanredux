import assert from 'node:assert/strict'
import test from 'node:test'
import reducer, {
  addCard,
  addColumn,
  deleteCard,
  deleteColumn,
  initialBoard,
  moveCard,
  redo,
  renameColumn,
  undo,
  undoable,
  updateCard,
} from '../src/features/boardSlice.js'

const history = undoable(reducer)

test('moveCard moves a card into another column', () => {
  const next = reducer(undefined, moveCard({
    from: { columnId: 'todo', index: 0 },
    to: { columnId: 'doing', index: 0 },
  }))
  assert.deepEqual(next.columns.todo.cardIds, ['a2'])
  assert.deepEqual(next.columns.doing.cardIds, ['a1'])
  assert.equal(next.cards.a1.title, 'Plan the sprint')
})

test('moveCard reorders cards inside one column', () => {
  const next = reducer(undefined, moveCard({
    from: { columnId: 'todo', index: 0 },
    to: { columnId: 'todo', index: 1 },
  }))
  assert.deepEqual(next.columns.todo.cardIds, ['a2', 'a1'])
})

test('update, delete, and column changes keep ids normalized', () => {
  let state = reducer(undefined, updateCard({ id: 'a1', changes: { title: 'Plan sprint goals', priority: 'medium' } }))
  assert.equal(state.cards.a1.title, 'Plan sprint goals')
  assert.equal(state.cards.a1.priority, 'medium')

  state = reducer(state, deleteCard('a2'))
  assert.equal(state.cards.a2, undefined)
  assert.deepEqual(state.columns.todo.cardIds, ['a1'])

  state = reducer(state, renameColumn({ id: 'doing', title: 'Doing' }))
  assert.equal(state.columns.doing.title, 'Doing')

  state = reducer(state, deleteColumn('todo'))
  assert.equal(state.columns.todo, undefined)
  assert.equal(state.cards.a1, undefined)
  assert.deepEqual(state.columnOrder, ['doing', 'done'])
})

test('undo and redo restore board snapshots and ignore unrelated actions', () => {
  let state = history(undefined, { type: '@@INIT' })
  assert.equal(state.present.columns.todo.title, initialBoard.columns.todo.title)
  const same = history(state, { type: 'not-a-board-action' })
  assert.equal(same, state)

  state = history(state, addCard('done', { title: 'Ship the README', label: 'work', priority: 'high', due: '' }))
  const addedId = state.present.columns.done.cardIds.at(-1)
  assert.equal(state.present.cards[addedId].title, 'Ship the README')
  assert.equal(state.past.length, 1)
  assert.deepEqual(state.future, [])

  state = history(state, undo())
  assert.equal(state.present.cards[addedId], undefined)
  assert.equal(state.future.length, 1)

  state = history(state, redo())
  assert.equal(state.present.cards[addedId].title, 'Ship the README')
})

test('blank names are ignored and surrounding spaces are trimmed', () => {
  const renamed = reducer(undefined, renameColumn({ id: 'todo', title: '  Backlog  ' }))
  assert.equal(renamed.columns.todo.title, 'Backlog')
  assert.equal(reducer(renamed, renameColumn({ id: 'todo', title: '   ' })), renamed)
  assert.equal(reducer(renamed, renameColumn({ id: 'missing', title: 'Later' })), renamed)

  const blankColumn = reducer(undefined, addColumn('   '))
  assert.equal(blankColumn.columnOrder.length, initialBoard.columnOrder.length)

  const updated = reducer(undefined, updateCard({ id: 'a1', changes: { title: '  Plan sprint goals  ', id: 'other' } }))
  assert.equal(updated.cards.a1.title, 'Plan sprint goals')
  assert.equal(updated.cards.other, undefined)

  let state = history(undefined, { type: '@@INIT' })
  assert.equal(history(state, renameColumn({ id: 'todo', title: '   ' })), state)
  state = history(state, addCard('done', { title: '   ', label: 'work', priority: 'low', due: '' }))
  assert.equal(state.present.columns.done.cardIds.length, 0)
  assert.equal(state.past.length, 0)
})

test('undo history keeps at most 50 snapshots', () => {
  let state = history(undefined, { type: '@@INIT' })
  for (let index = 0; index < 60; index += 1) state = history(state, addColumn(`Extra ${index}`))
  assert.equal(state.past.length, 50)
  assert.equal(state.present.columnOrder.length, initialBoard.columnOrder.length + 60)
})
