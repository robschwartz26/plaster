import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomSheet } from './BottomSheet'
import { PrivacyPanel } from './PrivacyPanel'
import { NotificationsPanel } from './NotificationsPanel'
import { WallPrefsPanel } from './WallPrefsPanel'
import { FindFriends } from './FindFriends'
import { useInteractiveTour } from './tour/InteractiveTour'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

interface Props {
  open: boolean
  onClose: () => void
}

// Injected at build time from package.json (vite.config.ts). Do not hand-edit:
// scripts/capgo-ota.mjs bumps package.json on every OTA release.
const APP_VERSION = __APP_VERSION__

export function SettingsPanel({ open, onClose }: Props) {
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const { user, signOut } = useAuth()
  const [showSocial, setShowSocial] = useState<boolean>(true)
  const [savingPrivacy, setSavingPrivacy] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [notifsOpen, setNotifsOpen] = useState(false)
  const [wallPrefsOpen, setWallPrefsOpen] = useState(false)
  const [findFriendsOpen, setFindFriendsOpen] = useState(false)
  const { start: startTour } = useInteractiveTour()
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !user) return
    supabase.from('profiles')
      .select('show_social_publicly')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setShowSocial(data.show_social_publicly ?? true)
      })
  }, [open, user])

  useEffect(() => {
    if (!open) {
      setConfirmingDelete(false)
      setConfirmText('')
      setDeleteError(null)
    }
  }, [open])

  async function performDelete() {
    if (confirmText !== 'DELETE' || deleting) return
    setDeleting(true)
    setDeleteError(null)
    try {
      const { error } = await supabase.functions.invoke('delete-my-account')
      if (error) throw error
      await signOut()
      navigate('/auth')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      setDeleteError(msg)
      setDeleting(false)
    }
  }

  function cancelDelete() {
    setConfirmingDelete(false)
    setConfirmText('')
    setDeleteError(null)
  }

  async function togglePrivacy() {
    if (!user || savingPrivacy) return
    const next = !showSocial
    setSavingPrivacy(true)
    setShowSocial(next)
    const { error } = await supabase.from('profiles')
      .update({ show_social_publicly: next })
      .eq('id', user.id)
    if (error) {
      setShowSocial(!next)
      console.error('[SettingsPanel] privacy update failed:', error)
    }
    setSavingPrivacy(false)
  }

  return (
    <>
    <BottomSheet open={open} onClose={onClose} title="Settings">
      <SettingRow
        label="Night theme"
        description={theme === 'night' ? 'On — using dark colors' : 'Off — using light colors'}
        checked={theme === 'night'}
        onToggle={toggle}
      />

      <SettingRow
        label="Show social activity publicly"
        description={showSocial ? 'Anyone can see your followers and following' : 'Only you and mutual follows can see'}
        checked={showSocial}
        onToggle={togglePrivacy}
        disabled={savingPrivacy}
      />

      <button
        onClick={() => setFindFriendsOpen(true)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 0',
          background: 'none',
          border: 'none',
          borderBottom: '1px solid var(--fg-08)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div>
          <p style={{
            margin: 0,
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 14, fontWeight: 600, color: 'var(--fg)',
          }}>
            Find friends & invite
          </p>
          <p style={{
            margin: '2px 0 0',
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 12, color: 'var(--fg-55)',
          }}>
            See who's on Plaster and invite people
          </p>
        </div>
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: 16, color: 'var(--fg-40)',
        }}>›</span>
      </button>

      <button
        onClick={() => setNotifsOpen(true)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 0',
          background: 'none',
          border: 'none',
          borderBottom: '1px solid var(--fg-08)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div>
          <p style={{
            margin: 0,
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 14, fontWeight: 600, color: 'var(--fg)',
          }}>
            Notifications
          </p>
          <p style={{
            margin: '2px 0 0',
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 12, color: 'var(--fg-55)',
          }}>
            Choose what's worth pinging you
          </p>
        </div>
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: 16, color: 'var(--fg-40)',
        }}>›</span>
      </button>

      <button
        onClick={() => setWallPrefsOpen(true)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 0',
          background: 'none',
          border: 'none',
          borderBottom: '1px solid var(--fg-08)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div>
          <p style={{
            margin: 0,
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 14, fontWeight: 600, color: 'var(--fg)',
          }}>
            Personalize the wall
          </p>
          <p style={{
            margin: '2px 0 0',
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 12, color: 'var(--fg-55)',
          }}>
            Wall size, chip size, and your kinds of nights
          </p>
        </div>
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: 16, color: 'var(--fg-40)',
        }}>›</span>
      </button>

      <button
        onClick={() => setPrivacyOpen(true)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 0',
          background: 'none',
          border: 'none',
          borderBottom: '1px solid var(--fg-08)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div>
          <p style={{
            margin: 0,
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 14, fontWeight: 600, color: 'var(--fg)',
          }}>
            Privacy
          </p>
          <p style={{
            margin: '2px 0 0',
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 12, color: 'var(--fg-55)',
          }}>
            Manage blocked and muted users
          </p>
        </div>
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: 16, color: 'var(--fg-40)',
        }}>›</span>
      </button>

      <button
        onClick={() => { onClose(); startTour() }}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 0',
          background: 'none',
          border: 'none',
          borderBottom: '1px solid var(--fg-08)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div>
          <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, fontWeight: 600, color: 'var(--fg)' }}>
            Take a tour
          </p>
          <p style={{ margin: '2px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-55)' }}>
            See how Plaster works
          </p>
        </div>
        <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 16, color: 'var(--fg-40)' }}>›</span>
      </button>

      <div style={{ height: 24 }} />

      {/* Sign out lives here as well as on the profile, because the profile is
          the one screen that can fail to render. Delete an account from another
          device and this app is left holding a session for a user that no longer
          exists: YouScreen has nothing to draw, and since it owned the only sign
          out button in the app, there was no way back to the sign-in screen
          short of deleting and reinstalling. Settings always renders -- it needs
          nothing but the session -- so the escape hatch belongs here too. */}
      <button
        onClick={async () => { await signOut(); onClose() }}
        style={{
          display: 'block', width: '100%', textAlign: 'left',
          background: 'none', border: 'none', borderTop: '1px solid var(--fg-08)',
          padding: '16px 0', cursor: 'pointer',
        }}
      >
        <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, fontWeight: 600, color: 'var(--fg)' }}>
          Sign out
        </p>
        <p style={{ margin: '2px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-55)' }}>
          You'll need your email and password to get back in
        </p>
      </button>

      <div style={{ height: 24 }} />

      <p style={{ margin: '0 0 8px', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--fg-40)' }}>
        About
      </p>
      <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-65)' }}>
        Plaster v{APP_VERSION}
      </p>
      <p style={{ margin: '4px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-40)' }}>
        Portland's event poster wall.
      </p>

      <div style={{ height: 32 }} />

      <p style={{ margin: '0 0 8px', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--fg-40)' }}>
        Danger zone
      </p>

      {!confirmingDelete ? (
        <button
          onClick={() => setConfirmingDelete(true)}
          style={{
            width: '100%',
            padding: '11px 0',
            borderRadius: 8,
            border: '1px solid rgba(220,38,38,0.4)',
            background: 'transparent',
            color: 'rgb(220,38,38)',
            fontFamily: '"Space Grotesk", sans-serif',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Delete account
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-65)', lineHeight: 1.5 }}>
            This permanently deletes your account, plans, and activity. Your wall posts will be anonymized. This cannot be undone.
          </p>
          <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-65)' }}>
            Type <strong style={{ color: 'var(--fg)' }}>DELETE</strong> to confirm:
          </p>
          <input
            type="text"
            value={confirmText}
            onChange={e => setConfirmText(e.target.value)}
            placeholder="DELETE"
            autoCapitalize="characters"
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid var(--fg-25)',
              background: 'var(--fg-08)',
              color: 'var(--fg)',
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: 14,
              outline: 'none',
            }}
          />
          {deleteError && (
            <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'rgb(220,38,38)' }}>
              {deleteError}
            </p>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={cancelDelete}
              disabled={deleting}
              style={{
                flex: 1,
                padding: '11px 0',
                borderRadius: 8,
                border: '1px solid var(--fg-25)',
                background: 'transparent',
                color: 'var(--fg-55)',
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              onClick={performDelete}
              disabled={confirmText !== 'DELETE' || deleting}
              style={{
                flex: 1,
                padding: '11px 0',
                borderRadius: 8,
                border: 'none',
                background: confirmText === 'DELETE' && !deleting ? 'rgb(220,38,38)' : 'var(--fg-15)',
                color: confirmText === 'DELETE' && !deleting ? '#fff' : 'var(--fg-40)',
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 600,
                fontSize: 14,
                cursor: confirmText === 'DELETE' && !deleting ? 'pointer' : 'default',
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              {deleting ? 'Deleting…' : 'Delete forever'}
            </button>
          </div>
        </div>
      )}
    </BottomSheet>
    <PrivacyPanel open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    <NotificationsPanel open={notifsOpen} onClose={() => setNotifsOpen(false)} />
    <WallPrefsPanel open={wallPrefsOpen} onClose={() => setWallPrefsOpen(false)} />
    {/* Find friends & invite — reuses the onboarding FindFriends flow, which
        carries its own 5.1.2 consent screen before any contacts access. */}
    {findFriendsOpen && (
      <div style={{ position: 'fixed', inset: 0, zIndex: 320, background: 'var(--bg)', paddingTop: 'env(safe-area-inset-top)' }}>
        <FindFriends onDone={() => setFindFriendsOpen(false)} />
      </div>
    )}
    </>
  )
}

interface SettingRowProps {
  label: string
  description?: string
  checked: boolean
  onToggle: () => void
  disabled?: boolean
}

function SettingRow({ label, description, checked, onToggle, disabled }: SettingRowProps) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      padding: '12px 0',
      borderBottom: '1px solid var(--fg-08)',
      opacity: disabled ? 0.5 : 1,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--fg)' }}>
          {label}
        </p>
        {description && (
          <p style={{ margin: '2px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-55)' }}>
            {description}
          </p>
        )}
      </div>
      <button
        onClick={onToggle}
        disabled={disabled}
        aria-pressed={checked}
        style={{
          width: 44,
          height: 26,
          borderRadius: 13,
          border: 'none',
          background: checked ? '#A855F7' : 'var(--fg-15)',
          position: 'relative',
          cursor: disabled ? 'default' : 'pointer',
          padding: 0,
          flexShrink: 0,
          transition: 'background 0.2s',
        }}
      >
        <span style={{
          position: 'absolute',
          top: 3,
          left: checked ? 21 : 3,
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 0.2s',
        }} />
      </button>
    </div>
  )
}
