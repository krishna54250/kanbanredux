import { configureStore } from '@reduxjs/toolkit'
import board, { undoable } from './features/boardSlice'
import ui, { setSaveError } from './features/uiSlice'
import { loadPreloadedState, persistState } from './lib/storage'

export const store = configureStore({
  reducer: { board: undoable(board), ui },
  preloadedState: loadPreloadedState(),
})

// Save the current board, not the undo history, plus UI preferences.
store.subscribe(() => {
  const saveError = !persistState(store.getState())
  if (store.getState().ui.saveError !== saveError) store.dispatch(setSaveError(saveError))
})
