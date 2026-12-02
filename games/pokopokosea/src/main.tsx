import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { preloadHomeAssets, HOME_BACKGROUNDS } from './utils/preload'
import { storageService } from './services/storageService'
import { getCurrentSeaLevel } from './hooks/useGameState'

// 最初に表示するホームの背景を、画面を組み立てる前から読みこみ始める
const firstBg = HOME_BACKGROUNDS[getCurrentSeaLevel(storageService.load().discoveredFishIds.length).background]
preloadHomeAssets(firstBg)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
