import { createSlice } from '@reduxjs/toolkit'
import { prefersDark } from '../lib/theme'

const slice = createSlice({
  name: 'ui',
  initialState: { search: '', label: 'all', dark: prefersDark(), saveError: false },
  reducers: {
    setSearch: (state, action) => { state.search = action.payload },
    setLabel: (state, action) => { state.label = action.payload },
    toggleDark: (state) => { state.dark = !state.dark },
    setSaveError: (state, action) => { state.saveError = action.payload },
  },
})

export const { setSearch, setLabel, toggleDark, setSaveError } = slice.actions
export default slice.reducer
