import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { ensureAnonymousSession } from './shared/supabase/identity'
import { useIdentityStore } from './stores/identityStore'
import './styles/globals.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

// Bootstrap the anonymous identity in the background — never blocks rendering.
// Resolves to null (and stays fully usable) when Supabase is unconfigured or blocked.
ensureAnonymousSession()
  .then((userId) => {
    useIdentityStore.getState().setUserId(userId)
  })
  .catch(() => {
    useIdentityStore.getState().setUserId(null)
  })
  .finally(() => {
    useIdentityStore.getState().setReady(true)
  })

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
)
