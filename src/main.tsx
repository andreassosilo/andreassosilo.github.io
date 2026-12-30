import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

const container = document.getElementById('root')!
const page = (
  <StrictMode>
    <App />
  </StrictMode>
)
if (container.firstElementChild) hydrateRoot(container, page)
else createRoot(container).render(page)
document.documentElement.classList.remove('no-js')
