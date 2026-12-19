import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/tokens.css'
import './styles/global.css'
import './styles/components.css'
import './styles/designSystem.css'
import './styles/layouts.css'
import './styles/pages.css'
import './styles/candidate.css'
import './styles/premiumHomepage.css'
import './styles/corporatePages.css'
import './styles/login.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
