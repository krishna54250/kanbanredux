import { FILTER_LABELS, LABELS, PRIORITIES, STORAGE_KEY } from '../constants.js'
import { prefersDark } from './theme.js'

const labels = new Set(LABELS)
const priorities = new Set(PRIORITIES)

export function sanitizeBoard(board) {
  if (!board || typeof board !== 'object' || !board.cards || typeof board.cards !== 'object') return null
  if (!board.columns || typeof board.columns !== 'object' || !Array.isArray(board.columnOrder)) return null

  const cards = {}
  const columns = {}
  const columnOrder = []

  for (const id of board.columnOrder) {
    if (typeof id !== 'string' || columns[id]) continue
    const column = board.columns[id]
    if (!column || typeof column !== 'object') continue
    const title = typeof column.title === 'string' ? column.title : 'Untitled'
    const cardIds = []
    const sourceIds = Array.isArray(column.cardIds) ? column.cardIds : []
    for (const cardId of sourceIds) {
      if (typeof cardId !== 'string' || cards[cardId]) continue
      const card = board.cards[cardId]
      if (!card || typeof card !== 'object' || typeof card.title !== 'string') continue
      cards[cardId] = {
        id: cardId,
        title: card.title,
        label: labels.has(card.label) ? card.label : 'work',
        priority: priorities.has(card.priority) ? card.priority : 'medium',
        due: typeof card.due === 'string' ? card.due : '',
      }
      cardIds.push(cardId)
    }
    columns[id] = { id, title, cardIds }
    columnOrder.push(id)
  }

  return { cards, columns, columnOrder }
}

export function sanitizeUi(ui) {
  const source = ui && typeof ui === 'object' ? ui : {}
  return {
    search: typeof source.search === 'string' ? source.search : '',
    label: FILTER_LABELS.includes(source.label) ? source.label : 'all',
    dark: typeof source.dark === 'boolean' ? source.dark : prefersDark(),
    saveError: false,
  }
}

function readRaw() {
  if (typeof localStorage === 'undefined') return undefined
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!raw || typeof raw !== 'object') return undefined
    return raw
  } catch {
    return undefined
  }
}

export function loadPreloadedState() {
  const saved = readRaw()
  if (!saved) return undefined
  const board = sanitizeBoard(saved.board)
  const hasUi = Boolean(saved.ui && typeof saved.ui === 'object')
  if (!board && !hasUi) return undefined
  const state = { ui: sanitizeUi(saved.ui) }
  if (board) state.board = { past: [], present: board, future: [] }
  return state
}

export function persistState(state) {
  if (typeof localStorage === 'undefined') return false
  try {
    const { search, label, dark } = state.ui
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      board: state.board.present,
      ui: { search, label, dark },
    }))
    return true
  } catch {
    // Quota or private-mode failures leave the in-memory board usable.
    return false
  }
}
