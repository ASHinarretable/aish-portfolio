import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/theme.css'

// Initialize theme preference on page load
const savedTheme = localStorage.getItem('theme-preference')
if (savedTheme) {
  document.documentElement.setAttribute('data-theme', savedTheme)
}

// Note: deliberately not wrapping in React.StrictMode — its dev-only
// double mount/cleanup cycle races with Phaser's async scene boot
// sequence (Phaser.Game gets destroyed mid-boot, scenes never transition).
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
