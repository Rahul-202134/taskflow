import { ButtonHTMLAttributes, ReactNode, useEffect } from 'react'

export function Button({ variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  return <button type="button" {...props} className={`btn btn-${variant}`} />
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>
        <span>{label}</span>
        {children}
      </label>
      {error && <small role="alert">{error}</small>}
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </header>
        {children}
      </div>
    </div>
  )
}

export const Loading = () => <p role="status">Loading…</p>
export const Empty = ({ children }: { children: ReactNode }) => <p className="muted">{children}</p>

export function ErrorMessage({ error, onRetry }: { error: { message?: string }; onRetry?: () => void }) {
  return (
    <div className="error" role="alert">
      {error.message ?? 'Request failed'}
      {onRetry && <Button variant="ghost" onClick={onRetry}>Retry</Button>}
    </div>
  )
}
