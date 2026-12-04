import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { endSession, useAppDispatch, useAppSelector } from './store'
import { Button } from './components/ui'
import { AuthPage } from './pages/AuthPage'
import { BoardPage } from './pages/BoardPage'
import { ProjectsPage } from './pages/ProjectsPage'

function ProtectedLayout() {
  const token = useAppSelector((s) => s.auth.token)
  const dispatch = useAppDispatch()
  if (!token) return <Navigate to="/login" replace />
  return (
    <>
      <nav>
        <strong>TaskFlow</strong>
        <Button variant="ghost" onClick={() => dispatch(endSession(false))}>Log out</Button>
      </nav>
      <Outlet />
    </>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<BoardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  )
}
