import { useCallback, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { CapacitorUpdater } from '@capgo/capacitor-updater'
import { BottomSheet } from '@/components/BottomSheet'
import { detectMobileOS, storeUrl, storeName } from '@/lib/appStore'

const DISMISSED_FOR = 'plaster_update_notice_dismissed_for'

/**
 * The one case where Plaster asks someone to visit the store.
 *
 * Almost every release here is JavaScript and reaches people silently over the
 * air: they open the app, the bundle downloads, the next launch has it. No
 * prompt, nothing to tap. A general "an update is available" alert would
 * therefore be pointing at an App Store with nothing new in it, interrupting
 * someone who opened the app to find a show -- the small respectable version of
 * exactly the attention-harvesting the product is built against.
 *
 * But there is a real failure underneath, and it is the invisible kind. Capgo
 * will not serve a bundle to an app whose NATIVE version is below the bundle's
 * floor. When that happens the app does not break or complain. It silently
 * stops receiving updates, forever, looking perfectly fine while it rots. The
 * person would never find out, and neither would we.
 *
 * `majorAvailable` and `breakingAvailable` fire in exactly that situation and
 * no other: the server has something this device cannot take over the air.
 *
 * Note the split between the trigger and the words. The trigger is strict --
 * this appears only when a store visit genuinely achieves something, never
 * for the ordinary silent releases. The WORDS are deliberately ordinary: "a
 * new version is ready", not "you are cut off from updates". Nobody needs to
 * learn how over-the-air delivery works to update an app, and warning language
 * manufactures worry about a situation that is, from where they are standing,
 * completely routine. Precision belongs in the condition, not the copy.
 *
 * Dismissal is remembered per version, so someone who taps away is not nagged
 * again until a genuinely newer one appears.
 */
export function UpdateRequiredSheet() {
  const [version, setVersion] = useState<string | null>(null)

  // Hoisted so the DEV door below goes through the SAME path as the real
  // listener. A door that sets the state directly would skip this check and
  // happily "prove" a dismissal rule it never ran -- which is how the first
  // cut of this passed a test it should have failed.
  const onStranded = useCallback((v?: string) => {
    const ver = v ?? 'unknown'
    if (localStorage.getItem(DISMISSED_FOR) === ver) return
    setVersion(ver)
  }, [])

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    let majorH: { remove: () => void } | undefined
    let breakingH: { remove: () => void } | undefined

    CapacitorUpdater.addListener('majorAvailable', e => onStranded(e?.version))
      .then(h => { majorH = h }).catch(() => {})
    CapacitorUpdater.addListener('breakingAvailable', e => onStranded(e?.version))
      .then(h => { breakingH = h }).catch(() => {})

    return () => { majorH?.remove(); breakingH?.remove() }
  }, [onStranded])

  // DEV: no way to make the server strand a device on demand, so there has to
  // be a door. localhost only -- import.meta.env.DEV, never a hostname check:
  // inside Capacitor the app is served from capacitor://localhost, so a
  // hostname test is TRUE in the shipped app.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const w = window as unknown as { __plasterShowUpdateSheet?: (v?: string) => void }
    w.__plasterShowUpdateSheet = (v = '1.2.0') => onStranded(v)
    return () => { delete w.__plasterShowUpdateSheet }
  }, [onStranded])

  const close = () => {
    if (version) localStorage.setItem(DISMISSED_FOR, version)
    setVersion(null)
  }

  if (!version) return null
  const os = detectMobileOS() ?? 'ios'

  return (
    <BottomSheet open onClose={close} title="Update available">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 8 }}>
        <p style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, color: 'var(--fg-55)', lineHeight: 1.6, margin: 0 }}>
          A new version of Plaster is ready in {storeName(os)}. Grab it whenever suits you.
        </p>
        <button
          onClick={() => { window.open(storeUrl(os), '_blank'); close() }}
          style={{
            width: '100%', padding: '14px 0', borderRadius: 14, border: 'none',
            background: 'var(--fg)', color: 'var(--bg)',
            fontFamily: '"Space Grotesk", sans-serif', fontSize: 15, fontWeight: 600, cursor: 'pointer',
          }}
        >
          Open {storeName(os)}
        </button>
        <button
          onClick={close}
          style={{
            width: '100%', padding: '12px 0', borderRadius: 14,
            border: '1px solid var(--fg-25)', background: 'transparent', color: 'var(--fg-55)',
            fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, cursor: 'pointer',
          }}
        >
          Later
        </button>
      </div>
    </BottomSheet>
  )
}
