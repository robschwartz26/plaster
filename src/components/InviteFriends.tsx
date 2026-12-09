import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { Contacts } from '@capacitor-community/contacts'
import { ensureContactsPermission } from '@/lib/contactHash'

/**
 * PARKED — built, finished, wired to nothing. Rob walked the existing signup on
 * 2026-12-09, decided it was fine as it stands, and this was reverted out of
 * OnboardingScreen before it ever shipped. Kept because it works and the idea
 * may come back, not because anything imports it. To use it: render it where
 * OnboardingScreen's 'find_friends' step currently renders FindFriends, and
 * delete this paragraph.
 *
 * InviteFriends — "Who are we going out with?"
 *
 * Replaces the contact-MATCHING step in onboarding. Matching asks the server
 * who among your contacts is already here; at this size the honest answer is
 * nobody, which makes it a cold ask that returns an empty list. This asks the
 * opposite question: who would you want here.
 *
 * The privacy claim is stronger than matching's, and it is literal rather than
 * reassuring: NOTHING leaves the device. No hashes, no upload, no RPC. Contacts
 * are read into memory, rendered, and handed to the OS Messages composer. The
 * app never sees a reply and nothing is persisted.
 *
 * Numbers are deliberately never rendered. Faces and names only — a contact
 * list that looks like your friends rather than a database export. Numbers
 * exist in memory solely to build the sms: URL.
 *
 * One link, not two: plasterthewall.com/get already sniffs the device and
 * redirects iPhone -> App Store, Android -> Play, anything else -> a page with
 * both. The old bulk invite pasted both store URLs into the message body
 * because a share sheet's `url` field only holds one; /get makes that
 * unnecessary and the message reads like a person wrote it.
 */

const INVITE_LINK = 'https://plasterthewall.com/get'
const INVITE_BODY = `Come out with me — this is Plaster, every show and event in Portland on one wall. ${INVITE_LINK}`

interface Friend {
  id: string
  name: string
  phone: string
  /** base64 data URI from the contact card, when they have a photo. */
  photo: string | null
}

interface Props {
  onDone: () => void
}

// Device contacts, trimmed to what this screen needs: a name, ONE number to
// text, and a face if the card has one. Anyone without a number is dropped --
// there is no way to text them, so showing them would only be a dead row.
async function readInvitableContacts(): Promise<Friend[]> {
  try {
    const { contacts: raw } = await Contacts.getContacts({
      projection: { name: true, phones: true, image: true },
    })
    const byKey = new Map<string, Friend>()
    for (const c of raw) {
      const phone = (c.phones ?? [])
        .map(p => p.number)
        .find((n): n is string => typeof n === 'string' && n.trim().length > 0)
      if (!phone) continue

      const name = c.name?.display || c.name?.given || ''
      if (!name.trim()) continue

      // iOS returns the same person once per account container (iCloud, Gmail,
      // …). Keying on name+number collapses those; without it the list shows
      // duplicates and React keys collide.
      const key = `${name}|${phone.replace(/\D/g, '')}`
      if (byKey.has(key)) continue

      const b64 = c.image?.base64String ?? null
      byKey.set(key, {
        id: key,
        name,
        phone,
        photo: b64 ? (b64.startsWith('data:') ? b64 : `data:image/jpeg;base64,${b64}`) : null,
      })
    }
    return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name))
  } catch (err) {
    console.error('[InviteFriends] read failed:', err)
    return []
  }
}

// Localhost web has no Contacts plugin, and its calls hang rather than throw.
// Standing DEV-path rule: the screen must be exercisable in a desktop browser.
const DEV_MOCK: Friend[] = [
  { id: 'm1', name: 'Ada Lovelace', phone: '+15035550101', photo: null },
  { id: 'm2', name: 'Bruce Wayne', phone: '+15035550102', photo: null },
  { id: 'm3', name: 'Carla Jimenez', phone: '+15035550103', photo: null },
  { id: 'm4', name: 'Desmond Hume', phone: '+15035550104', photo: null },
  { id: 'm5', name: 'Esi Mensah', phone: '+15035550105', photo: null },
]

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function InviteFriends({ onDone }: Props) {
  const [screen, setScreen] = useState<'intro' | 'loading' | 'list' | 'choose' | 'solo' | 'denied'>('intro')
  const [sent, setSent] = useState<Set<string>>(new Set())
  const [friends, setFriends] = useState<Friend[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')

  useEffect(() => () => setSelected(new Set()), [])

  async function openContacts() {
    setScreen('loading')
    // import.meta.env.DEV, NOT hostname === 'localhost': the Capacitor WebView
    // serves from capacitor://localhost, so a hostname check is TRUE in the
    // shipped app. See the same warning in YouScreen.
    if (!Capacitor.isNativePlatform()) {
      setFriends(import.meta.env.DEV ? DEV_MOCK : [])
      setScreen('list')
      return
    }
    const perm = await ensureContactsPermission()
    if (perm !== 'granted') { setScreen('denied'); return }
    setFriends(await readInvitableContacts())
    setScreen('list')
  }

  function toggle(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function smsUrl(numbers: string[]): string {
    const android = Capacitor.getPlatform() === 'android'
    return `sms:${numbers.join(android ? ';' : ',')}${android ? '?' : '&'}body=${encodeURIComponent(INVITE_BODY)}`
  }

  // Group: one thread with everyone in it. For people you go out WITH that is
  // usually the point -- the plan happens in that thread. Messages opens
  // prefilled and the user still presses send, so nothing goes out on their
  // behalf either way.
  function sendGroup() {
    const numbers = chosen.map(f => f.phone)
    if (numbers.length === 0) return
    window.open(smsUrl(numbers), '_self')
    onDone()
  }

  // Individually: iOS can only hold one composer at a time, so this is
  // user-driven rather than a queue -- tap a name, Messages opens for that
  // person alone, come back, tap the next. Any order, stop whenever.
  function sendOne(f: Friend) {
    window.open(smsUrl([f.phone]), '_self')
    setSent(prev => new Set(prev).add(f.id))
  }

  const chosen = friends.filter(f => selected.has(f.id))
  const q = search.trim().toLowerCase()
  const shown = q ? friends.filter(f => f.name.toLowerCase().includes(q)) : friends

  const skipBtn = (label: string) => (
    <button onClick={onDone} style={{
      background: 'none', border: 'none', color: 'var(--fg-55)',
      fontFamily: '"Space Grotesk", sans-serif', fontSize: 14,
      padding: 12, cursor: 'pointer',
    }}>{label}</button>
  )

  if (screen === 'intro' || screen === 'loading' || screen === 'denied') {
    const denied = screen === 'denied'
    return (
      <div style={wrap}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 28px', textAlign: 'center' }}>
          <h2 style={heading}>{denied ? 'Contacts are off' : 'Who are we going out with?'}</h2>
          <p style={body}>
            {denied
              ? 'No problem — you can invite people any time from your profile.'
              : 'Send Plaster to the friends you love going out with, and the ones who never miss a show.'}
          </p>
          {screen === 'loading'
            ? <p style={{ ...body, color: 'var(--fg-40)' }}>…</p>
            : !denied && <button onClick={openContacts} style={primaryBtn}>Pick my friends</button>}
          {skipBtn(denied ? 'Continue' : 'Not right now')}
          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={() => { setFriends(DEV_MOCK); setScreen('list') }}
              style={{ marginTop: 4, padding: '5px 10px', borderRadius: 6, border: '1px dashed var(--fg-25)', background: 'transparent', color: 'var(--fg-40)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer' }}
            >DEV: fake contacts</button>
          )}
        </div>
      </div>
    )
  }

  const backBtn = (to: 'list' | 'choose') => (
    <button onClick={() => setScreen(to)} style={{
      background: 'none', border: 'none', color: 'var(--fg-55)',
      fontFamily: '"Space Grotesk", sans-serif', fontSize: 14,
      padding: 12, cursor: 'pointer', alignSelf: 'flex-start',
    }}>← Back</button>
  )

  // Chosen, now how. Offered rather than assumed: a group thread is right for
  // the people you actually go out with, and wrong for a list that happens to
  // include your boss. Back returns to the list with the selection intact --
  // this is the moment people realise they picked one person too many.
  if (screen === 'choose') {
    return (
      <div style={wrap}>
        {backBtn('list')}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 28px', textAlign: 'center' }}>
          <h2 style={heading}>How should it go out?</h2>
          <p style={body}>{chosen.map(f => f.name).join(', ')}</p>
          <button onClick={sendGroup} style={{ ...primaryBtn, width: '100%', maxWidth: 300 }}>
            One group text
          </button>
          <p style={{ ...body, fontSize: 12, color: 'var(--fg-40)', margin: '8px 0 20px' }}>
            Everyone lands in the same thread.
          </p>
          <button onClick={() => setScreen('solo')} style={{ ...primaryBtn, width: '100%', maxWidth: 300, background: 'transparent', color: 'var(--fg)', border: '1px solid var(--fg-25)' }}>
            Text them separately
          </button>
          <p style={{ ...body, fontSize: 12, color: 'var(--fg-40)', margin: '8px 0 0' }}>
            One at a time, in any order.
          </p>
        </div>
      </div>
    )
  }

  if (screen === 'solo') {
    const allSent = chosen.every(f => sent.has(f.id))
    return (
      <div style={wrap}>
        {backBtn('choose')}
        <div style={{ padding: '0 20px 10px' }}>
          <h2 style={{ ...heading, textAlign: 'left', fontSize: 20, margin: '0 0 4px' }}>Text them separately</h2>
          <p style={{ ...body, textAlign: 'left', fontSize: 13, margin: 0 }}>
            Messages opens for one person at a time. Come back here for the next.
          </p>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {chosen.map(f => {
            const done = sent.has(f.id)
            return (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px' }}>
                {f.photo
                  ? <img src={f.photo} alt="" style={{ ...avatar, opacity: done ? 0.4 : 1 }} />
                  : <span style={{ ...avatar, opacity: done ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--fg-15)', color: 'var(--fg-55)', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 15 }}>{initials(f.name)}</span>}
                <span style={{ flex: 1, fontFamily: '"Space Grotesk", sans-serif', fontSize: 15, color: done ? 'var(--fg-40)' : 'var(--fg)' }}>{f.name}</span>
                <button onClick={() => sendOne(f)} style={{
                  flexShrink: 0, padding: '6px 14px', borderRadius: 8, border: done ? '1px solid var(--fg-15)' : 'none',
                  background: done ? 'transparent' : '#A855F7', color: done ? 'var(--fg-40)' : '#fff',
                  fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                }}>{done ? 'Again' : 'Text'}</button>
              </div>
            )
          })}
        </div>
        <div style={{ flexShrink: 0, padding: '10px 20px calc(16px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--fg-08)' }}>
          <button onClick={onDone} style={{ ...primaryBtn, width: '100%', opacity: allSent ? 1 : 0.85 }}>
            {allSent ? 'All done' : 'Done'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={wrap}>
      <div style={{ padding: '20px 20px 8px', flexShrink: 0 }}>
        <h2 style={{ ...heading, textAlign: 'left', fontSize: 20, margin: '0 0 10px' }}>Who are we going out with?</h2>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search your contacts…"
          style={{
            width: '100%', padding: '10px 14px', borderRadius: 10,
            border: '1px solid var(--fg-15)', background: 'var(--fg-08)',
            color: 'var(--fg)', fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 14, outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
        {shown.length === 0 && (
          <p style={{ ...body, color: 'var(--fg-40)', padding: '28px 20px' }}>
            {friends.length === 0 ? 'No contacts with a phone number.' : 'Nobody by that name.'}
          </p>
        )}
        {shown.map(f => {
          const on = selected.has(f.id)
          return (
            <button
              key={f.id}
              onClick={() => toggle(f.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                padding: '10px 20px', background: 'none', border: 'none',
                cursor: 'pointer', textAlign: 'left',
              }}
            >
              {f.photo
                ? <img src={f.photo} alt="" style={avatar} />
                : <span style={{ ...avatar, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--fg-15)', color: 'var(--fg-55)', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 15 }}>{initials(f.name)}</span>}
              <span style={{ flex: 1, fontFamily: '"Space Grotesk", sans-serif', fontSize: 15, color: 'var(--fg)' }}>{f.name}</span>
              <span style={{
                flexShrink: 0, width: 22, height: 22, borderRadius: '50%',
                border: on ? 'none' : '1.5px solid var(--fg-25)',
                background: on ? '#A855F7' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: 13, lineHeight: 1,
              }}>{on ? '✓' : ''}</span>
            </button>
          )
        })}
      </div>

      <div style={{ flexShrink: 0, padding: '10px 20px calc(16px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--fg-08)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <button onClick={() => setScreen('choose')} disabled={selected.size === 0} style={{ ...primaryBtn, width: '100%', opacity: selected.size === 0 ? 0.4 : 1 }}>
          {selected.size === 0 ? 'Pick a few friends' : `Next — ${selected.size} selected`}
        </button>
        {skipBtn('Maybe later')}
      </div>
    </div>
  )
}

const wrap: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'var(--bg)', zIndex: 10,
  display: 'flex', flexDirection: 'column',
  paddingTop: 'env(safe-area-inset-top)',
}
const heading: React.CSSProperties = {
  fontFamily: '"Playfair Display", serif', fontWeight: 900, fontSize: 26,
  color: 'var(--fg)', margin: '0 0 12px', textAlign: 'center',
}
const body: React.CSSProperties = {
  fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, lineHeight: 1.55,
  color: 'var(--fg-55)', margin: '0 0 16px', textAlign: 'center',
}
const primaryBtn: React.CSSProperties = {
  background: '#A855F7', color: '#fff', border: 'none', borderRadius: 10,
  padding: '13px 28px', fontFamily: '"Space Grotesk", sans-serif',
  fontSize: 15, fontWeight: 700, cursor: 'pointer',
}
const avatar: React.CSSProperties = {
  width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', flexShrink: 0,
}
