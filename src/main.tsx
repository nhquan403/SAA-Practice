import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import { App } from './app/App.tsx'

// Pages restore their own scroll position (useKeptScroll); the browser's attempt
// would run before their content is there.
history.scrollRestoration = 'manual'

const root = document.getElementById('root')
if (!root) throw new Error('index.html thiếu #root')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
