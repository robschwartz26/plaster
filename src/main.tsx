import '@/lib/env' // Validates required env vars at boot. Throws fast if missing.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Capacitor } from '@capacitor/core'
import { Keyboard } from '@capacitor/keyboard'
import { StatusBar } from '@capacitor/status-bar'
import { CapacitorUpdater } from '@capgo/capacitor-updater'
import { recordVisit } from '@/lib/siteVisit'

if (Capacitor.isNativePlatform()) {
  Keyboard.setAccessoryBarVisible({ isVisible: false }).catch(() => { /* silent */ })
  // iOS: @capacitor/status-bar overlays the WebView (edge-to-edge). On Android,
  // @capacitor-community/safe-area owns edge-to-edge + inset polyfill (see
  // MainActivity), so we must NOT drive the status-bar plugin there — it would
  // conflict. Status-bar content color is set per-theme in useTheme.
  if (Capacitor.getPlatform() === 'ios') {
    StatusBar.setOverlaysWebView({ overlay: true }).catch(() => { /* silent */ })
  }
  // Capgo OTA: REQUIRED — tells the updater this bundle booted successfully.
  // Without it, every OTA update auto-rolls-back on the next launch. (Both platforms.)
  CapacitorUpdater.notifyAppReady().catch(() => { /* web / plugin absent */ })
}

// One row per session, so Rob can see what the site's traffic actually is.
// Fire-and-forget by construction: recordVisit never throws and never blocks
// paint. Deliberately here rather than in a route effect -- a visit is an
// arrival, not every screen someone then walks through.
recordVisit(window.location.pathname)

// Zoom is blocked declaratively (touch-action in index.css) and, on native iOS,
// structurally (PlasterBridgeViewController pins the scroll view's zoom range to
// 1). The listeners below are a belt for one case neither covers: Safari on
// plasterthewall.com, where there is no native layer to configure and older
// WebKit honours `gesturestart` but not touch-action's pinch rules.
//
// These are WebKit-proprietary and fire only during an actual pinch, so they cost
// nothing the rest of the time -- unlike the non-passive document touchmove
// listener they replace, which the browser had to consult before every scroll.
//
// Deliberately NOT hooked on touchstart: preventDefault there suppresses the
// synthesized click for the whole sequence, so anyone holding the phone with a
// thumb resting on the glass would find every tap dead -- the same symptom this
// is meant to cure.
const blockPinch = (e: Event) => e.preventDefault()
document.addEventListener('gesturestart', blockPinch)
document.addEventListener('gesturechange', blockPinch)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Hide native splash as soon as the React tree is mounted
import('@capacitor/splash-screen').then(({ SplashScreen }) => {
  SplashScreen.hide({ fadeOutDuration: 300 }).catch(() => {/* no-op when web */})
})
