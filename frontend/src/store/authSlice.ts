import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { tokenStore } from '../api/client'

const authSlice = createSlice({
  name: 'auth',
  initialState: () => ({ token: tokenStore.get(), expired: false }),
  reducers: {
    signedIn: (state, action: PayloadAction<string>) => {
      state.token = action.payload
      state.expired = false
    },
    signedOut: (state, action: PayloadAction<{ expired: boolean }>) => {
      state.token = null
      state.expired = action.payload.expired
    },
  },
})

export const { signedIn, signedOut } = authSlice.actions
export const authReducer = authSlice.reducer
