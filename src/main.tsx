import { StrictMode } from 'react'
import { hydrateRoot, createRoot } from 'react-dom/client'
import App from './App'
import './fonts.css'
import './styles.css'

if (typeof document !== 'undefined') {
  const root = document.getElementById('root')!
  if (root.hasChildNodes()) hydrateRoot(root, <StrictMode><App /></StrictMode>)
  else createRoot(root).render(<StrictMode><App /></StrictMode>)
}

export async function prerender() {
  const { renderToString } = await import('react-dom/server.edge')
  return {
    html: renderToString(<App />),
    head: {
      lang: 'ru',
      title: 'TAKT — Время в деталях',
      elements: new Set([{ type: 'meta', props: { name: 'description', content: 'TAKT — авторский концепт магазина механических часов. Поверните, загляните внутрь и найдите свой ритм.' } }]),
    },
  }
}
