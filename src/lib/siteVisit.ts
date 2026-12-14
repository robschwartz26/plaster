import { Capacitor } from '@capacitor/core'
import { supabase } from '@/lib/supabase'

const SESSION_KEY = 'plaster_visit_session'

/**
 * Record one visit, so Rob can see what the site's traffic actually looks like.
 *
 * Nothing recorded this before: no analytics package in the bundle, no
 * home-rolled tracking, and Vercel's Web Analytics was never switched on for
 * the project. Visits cannot be backfilled, so the count starts the day this
 * ships and no earlier.
 *
 * What it deliberately does NOT collect: no IP, no raw user-agent string, no
 * cookie, no account id, nothing that follows a person between sessions or
 * between sites. The session id is random, lives in sessionStorage, and dies
 * with the tab -- enough to tell one person reading five pages from five
 * people reading one, and nothing more. The referrer is reduced to its
 * HOSTNAME before it leaves the browser: that Google sent someone, never what
 * they searched for.
 *
 * It is also entirely fire-and-forget. A failure here must never be visible
 * to the person reading the wall -- the point of the wall is the posters, and
 * no one's evening should be interrupted by our bookkeeping.
 */
export async function recordVisit(path: string): Promise<void> {
  try {
    if (typeof window === 'undefined') return

    // One row per session, not per route change: the question is "how many
    // visits", and counting every in-app navigation would inflate it into
    // something that flatters rather than informs.
    if (sessionStorage.getItem(SESSION_KEY)) return
    const sessionId = (crypto.randomUUID?.() ?? String(Math.random()).slice(2)) + Date.now().toString(36)
    sessionStorage.setItem(SESSION_KEY, sessionId)

    let referrerHost: string | null = null
    try {
      if (document.referrer) {
        const h = new URL(document.referrer).hostname
        // Our own pages are not referrers; that is just someone moving around.
        if (h && h !== window.location.hostname) referrerHost = h
      }
    } catch { /* malformed referrer: leave it null */ }

    const w = window.innerWidth
    const device = w < 640 ? 'phone' : w < 1024 ? 'tablet' : 'desktop'
    const platform = Capacitor.isNativePlatform() ? Capacitor.getPlatform() : 'web'

    await supabase.from('site_visits').insert({
      session_id: sessionId,
      path,
      referrer_host: referrerHost,
      device,
      platform,
    })
  } catch {
    // Never surface. See above.
  }
}
