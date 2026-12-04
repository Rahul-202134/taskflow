import { tokenStore } from '../api/client'
import { createStore, endSession, startSession } from '../store'

test('stores the token on sign in and clears it on expiry', () => {
  const store = createStore()

  store.dispatch(startSession('abc'))
  expect(store.getState().auth.token).toBe('abc')

  store.dispatch(endSession(true))
  expect(store.getState().auth).toEqual({ token: null, expired: true })
  expect(tokenStore.get()).toBeNull()
})
