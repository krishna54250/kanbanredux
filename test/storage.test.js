import assert from 'node:assert/strict'
import test from 'node:test'
import { loadPreloadedState, persistState, sanitizeBoard, sanitizeUi } from '../src/lib/storage.js'

test('sanitizeBoard drops broken records and keeps a card in one column', () => {
  const board = sanitizeBoard({
    cards: {
      a1: { title: 'Keep me', label: 'nope', priority: 'urgent', due: 12 },
      bad: { label: 'work' },
    },
    columns: {
      todo: { title: 'To do', cardIds: ['a1', 'missing', 'bad', 'a1'] },
      doing: { title: 'Doing', cardIds: ['a1'] },
      skip: null,
    },
    columnOrder: ['todo', 'missing-column', 'doing', 'todo', 'skip'],
  })

  assert.deepEqual(board.columnOrder, ['todo', 'doing'])
  assert.deepEqual(board.columns.todo.cardIds, ['a1'])
  assert.deepEqual(board.columns.doing.cardIds, [])
  assert.deepEqual(board.cards.a1, {
    id: 'a1',
    title: 'Keep me',
    label: 'work',
    priority: 'medium',
    due: '',
  })
})

test('sanitizeBoard rejects a payload that is not a board', () => {
  assert.equal(sanitizeBoard(null), null)
  assert.equal(sanitizeBoard({ cards: {}, columns: {} }), null)
})

test('sanitizeBoard preserves an intentionally empty board', () => {
  assert.deepEqual(sanitizeBoard({ cards: {}, columns: {}, columnOrder: [] }), {
    cards: {},
    columns: {},
    columnOrder: [],
  })
})

test('sanitizeUi fills missing preferences', () => {
  assert.deepEqual(sanitizeUi({ search: 'plan', label: 'urgent', dark: true }), {
    search: 'plan',
    label: 'urgent',
    dark: true,
    saveError: false,
  })
  assert.deepEqual(sanitizeUi({ label: 'nope', dark: 'yes' }), {
    search: '',
    label: 'all',
    dark: false,
    saveError: false,
  })
})

test('persistState stores the board without undo history or save errors', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const memory = new Map()
  const install = (storage) => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: storage,
    })
  }
  install({
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: (key, value) => memory.set(key, String(value)),
  })
  try {
    const state = {
      board: {
        past: [{ columnOrder: ['old'] }],
        present: { cards: {}, columns: {}, columnOrder: [] },
        future: [],
      },
      ui: { search: 'plan', label: 'work', dark: true, saveError: true },
    }
    assert.equal(persistState(state), true)
    const saved = JSON.parse(memory.get('kanban-state'))
    assert.deepEqual(saved.ui, { search: 'plan', label: 'work', dark: true })
    assert.deepEqual(saved.board, state.board.present)

    const loaded = loadPreloadedState()
    assert.equal(loaded.ui.saveError, false)
    assert.deepEqual(loaded.board.past, [])
    assert.deepEqual(loaded.board.present.columnOrder, [])

    install({
      setItem() { throw new Error('quota') },
    })
    assert.equal(persistState(state), false)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})
