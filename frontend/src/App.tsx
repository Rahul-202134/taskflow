import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { Button } from './components/ui'
import { AuthPage } from './pages/AuthPage'
import { BoardPage } from './pages/BoardPage'
import { ProjectsPage } from './pages/ProjectsPage'

function ProtectedLayout() {
  const { token, signOut } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return (
    <>
      <nav>
        <strong>TaskFlow</strong>
        <Button variant="ghost" onClick={signOut}>Log out</Button>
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
