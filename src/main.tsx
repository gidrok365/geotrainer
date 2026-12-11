import { render } from 'preact'
import { App } from './app'
import './styles.css'
import { registerSW } from 'virtual:pwa-register'

render(<App />, document.getElementById('app')!)

// Auto-update the service worker so testers always get the latest build
registerSW({ immediate: true })
