import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import { setUnauthorizedHandler, tokenStore } from '../api/client'
import { apiSlice } from './apiSlice'
import { authReducer, signedIn, signedOut } from './authSlice'

export function createStore() {
  const store = configureStore({
    reducer: { auth: authReducer, [apiSlice.reducerPath]: apiSlice.reducer },
    middleware: (defaults) => defaults().concat(apiSlice.middleware),
  })
  setUnauthorizedHandler(() => store.dispatch(endSession(true)))
  return store
}

type Store = ReturnType<typeof createStore>
export const useAppDispatch = useDispatch.withTypes<Store['dispatch']>()
export const useAppSelector = useSelector.withTypes<ReturnType<Store['getState']>>()

export const startSession = (token: string) => (dispatch: (action: ReturnType<typeof signedIn>) => void) => {
  tokenStore.set(token)
  dispatch(signedIn(token))
}

/** Clears the token and cached data so the next user never sees them. */
export const endSession = (expired: boolean) => (dispatch: (action: { type: string }) => void) => {
  tokenStore.clear()
  dispatch(signedOut({ expired }))
  dispatch(apiSlice.util.resetApiState())
}
