import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { StoreProvider } from './store'
import { AssetsProvider } from './components/art'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <AssetsProvider><StoreProvider><HashRouter><App /></HashRouter></StoreProvider></AssetsProvider>
)
