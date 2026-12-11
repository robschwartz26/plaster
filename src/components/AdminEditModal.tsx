import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { type WallEvent } from '@/types/event'
import { type CropRect, type CropHandle, applyHandleDrag, optimizeImage } from '@/lib/cropUtils'
import { CATEGORIES } from '@/lib/categories'
import { eventLocalDate, eventLocalTime } from '@/lib/dates'
import { fileFromDrop, extractScheduleFromImage, friendlyExtractionError, mergeOccurrences } from '@/components/admin/adminShared'
import { resizeForExtraction, blobToBase64 } from '@/lib/cropUtils'
import { portlandToInstant } from '@/lib/portlandTime'

const IS_DEV = import.meta.env.DEV

interface Venue { id: string; name: string; neighborhood?: string }

interface Props {
  event: WallEvent
  onClose: () => void
  onSaved: (newPosterUrl?: string) => void  // details save + delete — closes modal
  onCropSaved: (newPosterUrl?: string) => void // crop save — modal stays open for undo
  onUndo: () => void                          // undo crop — Wall handles DB + state
}

const inputSt: React.CSSProperties = {
  width: '100%', background: 'rgba(240,236,227,0.05)', border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 6, padding: '10px 12px', color: '#f0ece3',  // fixed, not var(--fg): this panel is always dark
  fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, outline: 'none', boxSizing: 'border-box',
}
const dropSt = (active: boolean, busy: boolean): React.CSSProperties => ({
  border: `1px dashed ${active ? '#A855F7' : 'rgba(240,236,227,0.25)'}`,
  borderRadius: 10, padding: '14px 12px', textAlign: 'center',
  background: active ? 'rgba(168,85,247,0.08)' : 'transparent',
  cursor: busy ? 'wait' : 'pointer', transition: 'border-color .15s, background .15s',
})
const dropTitleSt: React.CSSProperties = {
  fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, fontWeight: 600,
  color: 'rgba(240,236,227,0.65)', margin: 0,
}
const dropHintSt: React.CSSProperties = {
  fontFamily: '"Space Grotesk", sans-serif', fontSize: 12,
  color: 'rgba(240,236,227,0.40)', margin: '3px 0 0',
}
const labelSt: React.CSSProperties = {
  display: 'block', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 600,
  letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.4)', marginBottom: 6,
}

// 8 handles: [key, leftPercent, topPercent, cursor]
const HANDLES: [CropHandle, number, number, string][] = [
  ['tl', 0, 0, 'nw-resize'], ['tc', 50, 0, 'n-resize'], ['tr', 100, 0, 'ne-resize'],
  ['ml', 0, 50, 'w-resize'],                              ['mr', 100, 50, 'e-resize'],
  ['bl', 0, 100, 'sw-resize'], ['bc', 50, 100, 's-resize'], ['br', 100, 100, 'se-resize'],
]

export function AdminEditModal({ event, onClose, onSaved, onCropSaved, onUndo }: Props) {
  // ── Crop state ─────────────────────────────────────────────
  const [cropMode, setCropMode] = useState(false)
  const [editCrop, setEditCrop] = useState<CropRect>({ x: 0, y: 0, width: 1, height: 1 })
  const [fillFrame, setFillFrame] = useState(event.fill_frame ?? false)
  const [focalX, setFocalX] = useState(event.focal_x ?? 0.5)
  const [focalY, setFocalY] = useState(event.focal_y ?? 0.5)
  const [showFocalPanel, setShowFocalPanel] = useState(false)
  const focalDragRef = useRef<{ startX: number; startY: number; startFocalX: number; startFocalY: number } | null>(null)

  // ── Position offset (contain mode) ────────────────────────────────────────
  const [offsetX, setOffsetX] = useState(event.poster_offset_x ?? 0)
  const [offsetY, setOffsetY] = useState(event.poster_offset_y ?? 0)
  const [offsetBackdrop, setOffsetBackdrop] = useState<string | null>(null)
  const offsetDragRef = useRef<{ startX: number; startY: number; startOffsetX: number; startOffsetY: number; imgW: number; imgH: number } | null>(null)

  // ── Undo state ─────────────────────────────────────────────
  const previousUrlRef = useRef<string | null>(null)
  const [undoAvailable, setUndoAvailable] = useState(false)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const imgWrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null) // ref on the actual <img> for precise drag coords
  // Cached loaded image — avoids re-fetching on every drag for the preview canvas
  const imgCacheRef = useRef<HTMLImageElement | null>(null)
  const [imgCacheReady, setImgCacheReady] = useState(false) // flips when cache loads → triggers preview
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const [previewBackdrop, setPreviewBackdrop] = useState<string | null>(null)
  const draggingRef = useRef<{ handle: CropHandle; startX: number; startY: number; startCrop: CropRect } | null>(null)

  // ── Image fetch (needed for Save Crop upload) ──────────────
  const [imageFile, setImageFile] = useState<File | null>(null)

  // ── Poster replacement (drop a new image onto the poster) ──
  const [replaceDrag, setReplaceDrag] = useState(false)
  const [pendingReplace, setPendingReplace] = useState<File | null>(null)
  const [pendingReplacePreview, setPendingReplacePreview] = useState<string | null>(null)
  const [groupCount, setGroupCount] = useState(0) // sibling occurrences sharing recurrence_group_id
  const [replacing, setReplacing] = useState(false)

  // ── Details form ───────────────────────────────────────────
  const [venues, setVenues] = useState<Venue[]>([])
  // Extra dates added here become sibling events sharing one
  // recurrence_group_id, so the wall treats them as one run.
  const [extraDates, setExtraDates] = useState<{ date: string; time: string }[]>([])
  // The AI rewrite is reversible in-panel: nothing is written until Save.
  const [rewriting, setRewriting] = useState(false)
  // Schedule drops accumulate: each screenshot is merged into what is already
  // held, so a run posted across several images piles up instead of replacing.
  const [schedBusy, setSchedBusy] = useState(false)
  const [schedErr, setSchedErr] = useState('')
  const [schedDrops, setSchedDrops] = useState(0)
  const [schedDrag, setSchedDrag] = useState(false)
  const [infoBusy, setInfoBusy] = useState(false)
  const [infoErr, setInfoErr] = useState('')
  const [infoDrag, setInfoDrag] = useState(false)
  const [preRewrite, setPreRewrite] = useState<string | null>(null)
  // ── The rest of this run ───────────────────────────────────
  // Found once on open, from the title and venue as they were BEFORE any edit:
  // retitling this row must not cut it loose from its own siblings mid-edit.
  // Not keyed on recurrence_group_id — only 5% of published events carry one,
  // while same-venue-same-title runs cover ~59% of the wall, so the group alone
  // would answer "no siblings" for nearly every real series (all 31 Nutcracker
  // rows among them). The group still counts when present.
  const [siblingIds, setSiblingIds] = useState<string[]>([])
  const [applyToRun, setApplyToRun] = useState(false)
  const [form, setForm] = useState({
    title: event.title,
    venue_id: event.venue_id ?? '',
    date: eventLocalDate(event.starts_at),
    time: eventLocalTime(event.starts_at),
    category: event.category,
    description: '',
  })

  useEffect(() => {
    let cancelled = false
    const title = (event.title ?? '').trim()
    if (!title) return
    ;(async () => {
      const byTitle = supabase.from('events').select('id')
        .eq('status', 'published').ilike('title', title).neq('id', event.id)
      const { data: a } = event.venue_id
        ? await byTitle.eq('venue_id', event.venue_id)
        : await byTitle
      const ids = new Set((a ?? []).map(r => r.id))
      if (event.recurrence_group_id) {
        const { data: b } = await supabase.from('events').select('id')
          .eq('recurrence_group_id', event.recurrence_group_id).neq('id', event.id)
        for (const r of b ?? []) ids.add(r.id)
      }
      if (!cancelled) setSiblingIds([...ids])
    })()
    return () => { cancelled = true }
  }, [event.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Save / delete state ────────────────────────────────────
  const [saving, setSaving] = useState<'crop' | 'details' | 'delete' | 'fill_frame' | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Clear undo timer on unmount
  useEffect(() => () => { if (undoTimerRef.current) clearTimeout(undoTimerRef.current) }, [])

  // ── On mount: fetch event details + venues + poster blob + cached img + smart bounds ─
  useEffect(() => {
    supabase.from('events').select('description, venue_id').eq('id', event.id).single()
      .then(({ data }) => {
        if (data) setForm(f => ({
          ...f,
          description: data.description ?? '',
          venue_id: data.venue_id ?? f.venue_id,
        }))
      })
  }, [event.id])

  useEffect(() => {
    supabase.from('venues').select('id, name, neighborhood').order('name')
      .then(({ data }) => { if (data) setVenues(data as Venue[]) })
  }, [])

  useEffect(() => {
    if (!event.poster_url) return
    fetch(event.poster_url)
      .then(r => r.blob())
      .then(blob => setImageFile(new File([blob], 'poster.jpg', { type: blob.type || 'image/jpeg' })))
      .catch(() => { /* save crop will be disabled */ })
  }, [event.poster_url])

  // Cache a loaded HTMLImageElement for the live preview canvas (avoids re-fetching on every drag)
  useEffect(() => {
    if (!event.poster_url) return
    setImgCacheReady(false)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imgCacheRef.current = img; setImgCacheReady(true)
      // Sample corners for the offset preview card backdrop
      try {
        const SIZE = 40
        const sc = document.createElement('canvas'); sc.width = SIZE; sc.height = SIZE
        const sctx = sc.getContext('2d')!; sctx.drawImage(img, 0, 0, SIZE, SIZE)
        const d = sctx.getImageData(0, 0, SIZE, SIZE).data
        const px = (x: number, y: number) => { const i = (y * SIZE + x) * 4; return `${d[i]},${d[i+1]},${d[i+2]}` }
        setOffsetBackdrop(`conic-gradient(from 0deg at 50% 50%, rgb(${px(2,2)}), rgb(${px(SIZE-3,2)}), rgb(${px(SIZE-3,SIZE-3)}), rgb(${px(2,SIZE-3)}), rgb(${px(2,2)}))`)
      } catch { setOffsetBackdrop(null) }
    }
    img.src = event.poster_url
  }, [event.poster_url])

  // ── Live preview canvas: redraws on every editCrop change using cached image ──
  useEffect(() => {
    if (!cropMode) return
    const canvas = previewCanvasRef.current
    const img = imgCacheRef.current
    if (!canvas || !img) return

    const ctx = canvas.getContext('2d')!
    const cw = canvas.width, ch = canvas.height
    const sx = editCrop.x * img.naturalWidth
    const sy = editCrop.y * img.naturalHeight
    const sw = Math.max(1, editCrop.width * img.naturalWidth)
    const sh = Math.max(1, editCrop.height * img.naturalHeight)
    ctx.clearRect(0, 0, cw, ch)
    if (fillFrame) {
      // cover: scale to fill canvas, clip overflow
      const scale = Math.max(cw / sw, ch / sh)
      const dw = sw * scale, dh = sh * scale
      ctx.save()
      ctx.beginPath(); ctx.rect(0, 0, cw, ch); ctx.clip()
      ctx.drawImage(img, sx, sy, sw, sh, (cw - dw) / 2, (ch - dh) / 2, dw, dh)
      ctx.restore()
    } else {
      // contain: letterbox within canvas
      const scale = Math.min(cw / sw, ch / sh)
      const dw = sw * scale, dh = sh * scale
      ctx.drawImage(img, sx, sy, sw, sh, (cw - dw) / 2, (ch - dh) / 2, dw, dh)
    }

    // Sample the 4 corners of the cropped region to generate a live backdrop
    try {
      const SIZE = 40
      const sc = document.createElement('canvas')
      sc.width = SIZE; sc.height = SIZE
      const sctx = sc.getContext('2d')!
      sctx.drawImage(img, sx, sy, sw, sh, 0, 0, SIZE, SIZE)
      const d = sctx.getImageData(0, 0, SIZE, SIZE).data
      const px = (x: number, y: number) => { const i = (y * SIZE + x) * 4; return `${d[i]},${d[i+1]},${d[i+2]}` }
      const tl = px(2, 2), tr = px(SIZE-3, 2), bl = px(2, SIZE-3), br = px(SIZE-3, SIZE-3)
      setPreviewBackdrop(`conic-gradient(from 0deg at 50% 50%, rgb(${tl}), rgb(${tr}), rgb(${br}), rgb(${bl}), rgb(${tl}))`)
    } catch { /* CORS taint — no backdrop */ }
  }, [cropMode, editCrop, imgCacheReady, fillFrame])

  // ── Global drag tracking (passive:false so we can preventDefault on touch) ──
  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      const d = draggingRef.current
      if (!d || !imgRef.current) return
      if ('touches' in e) e.preventDefault() // prevent page scroll while dragging
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
      // Use the actual rendered <img> rect — matches image pixels exactly (no letterbox offset)
      const rect = imgRef.current.getBoundingClientRect()
      setEditCrop(applyHandleDrag(d.startCrop, d.handle, (clientX - d.startX) / rect.width, (clientY - d.startY) / rect.height))
    }
    const onUp = () => { draggingRef.current = null }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchmove', onMove as EventListener, { passive: false })
    window.addEventListener('touchend', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchmove', onMove as EventListener)
      window.removeEventListener('touchend', onUp)
    }
  }, [])

  // ── Crop handlers ──────────────────────────────────────────
  const startDrag = (handle: CropHandle, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation(); e.preventDefault()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    draggingRef.current = { handle, startX: clientX, startY: clientY, startCrop: { ...editCrop } }
  }

  const handleEnterCrop = () => {
    setEditCrop({ x: 0, y: 0, width: 1, height: 1 })
    setCropMode(true)
  }

  // ── Save Fill Frame ────────────────────────────────────────
  const handleSaveFillFrame = async () => {
    setSaving('fill_frame'); setSaveError('')
    try {
      const { error } = await supabase.from('events').update({ fill_frame: fillFrame, focal_x: focalX, focal_y: focalY, poster_offset_x: offsetX, poster_offset_y: offsetY }).eq('id', event.id)
      if (error) throw error
    } catch (e) {
      setSaveError(String(e))
    } finally {
      setSaving(null)
    }
  }

  // ── Replace poster (drop a new image onto the current one) ─────────────
  // Accepts local files AND images dragged off a webpage (fileFromDrop).
  // Recurring events (shared recurrence_group_id) get a choice: replace the
  // poster on every occurrence, or just this date.
  async function handleReplaceDrop(e: React.DragEvent) {
    e.preventDefault(); e.stopPropagation()
    setReplaceDrag(false)
    if (cropMode) return // crop handles its own gestures
    setSaveError('')
    try {
      const f = await fileFromDrop(e)
      if (!f) { setSaveError('That drop had no image — drag the image itself, or drop a saved file.'); return }
      setPendingReplace(f)
      setPendingReplacePreview(URL.createObjectURL(f))
      // Count sibling occurrences → offer the all-vs-one choice only when real
      // Same definition of "the run" the details save uses — the group id alone
      // covers 5% of events, so this offered "all dates" almost never.
      setGroupCount(siblingIds.length ? siblingIds.length + 1 : 0)
      const siblings = siblingIds.length ? siblingIds.length + 1 : 0
      if (siblings <= 1) await applyReplace('one', f) // not recurring — replace immediately
    } catch {
      setSaveError("Couldn't fetch that image — save it locally and drop the file.")
    }
  }

  async function applyReplace(scope: 'one' | 'all', fileOverride?: File) {
    const f = fileOverride ?? pendingReplace
    if (!f || replacing) return
    setReplacing(true); setSaveError('')
    previousUrlRef.current = event.poster_url
    try {
      const optimized = await optimizeImage(f)
      const slug = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
      const filename = `${Date.now()}-${slug || 'poster'}.jpg`
      const { error: upErr } = await supabase.storage.from('posters')
        .upload(filename, optimized, { contentType: 'image/jpeg', upsert: false })
      if (upErr) throw upErr
      const { data: urlData } = supabase.storage.from('posters').getPublicUrl(filename)
      // New art → old focal/offset tuning no longer applies; reset to neutral.
      const patch = { poster_url: urlData.publicUrl, focal_x: 0.5, focal_y: 0.5, poster_offset_x: 0, poster_offset_y: 0 }
      const q = supabase.from('events').update(patch)
      const { error: updErr } = scope === 'all' && siblingIds.length
        ? await q.in('id', [event.id, ...siblingIds])
        : await q.eq('id', event.id)
      if (updErr) throw updErr
      setFocalX(0.5); setFocalY(0.5); setOffsetX(0); setOffsetY(0)
      setImageFile(new File([optimized], 'poster.jpg', { type: 'image/jpeg' })) // crop now works on the new art
      setPendingReplace(null); setPendingReplacePreview(null); setGroupCount(0)
      onCropSaved(urlData.publicUrl)
      if (scope === 'one') { // group replaces skip undo (it only restores this event)
        setUndoAvailable(true)
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
        undoTimerRef.current = setTimeout(() => setUndoAvailable(false), 30_000)
      }
    } catch (e2) {
      setSaveError(String(e2))
    } finally { setReplacing(false) }
  }

  // ── Save Crop ──────────────────────────────────────────────
  const handleSaveCrop = async () => {
    if (!imageFile) { console.warn('[SaveCrop] No imageFile — aborting'); return }
    setSaving('crop'); setSaveError('')
    // Store current URL before overwriting so undo can restore it
    previousUrlRef.current = event.poster_url
    console.log('[SaveCrop] Starting. Event ID:', event.id, '| imageFile size:', imageFile.size, '| crop:', editCrop, '| previousUrl:', previousUrlRef.current)
    try {
      const optimized = await optimizeImage(imageFile, editCrop)
      console.log('[SaveCrop] optimizeImage complete. Blob size:', optimized.size)

      const slug = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
      const filename = `${Date.now()}-${slug}.jpg`
      console.log('[SaveCrop] Uploading to storage bucket "posters":', filename)
      const { error: storageError, data: storageData } = await supabase.storage
        .from('posters').upload(filename, optimized, { contentType: 'image/jpeg', upsert: false })
      if (storageError) { console.error('[SaveCrop] Storage upload error:', storageError); throw storageError }
      console.log('[SaveCrop] Storage upload success:', storageData)

      const { data: urlData } = supabase.storage.from('posters').getPublicUrl(filename)
      console.log('[SaveCrop] Public URL:', urlData.publicUrl)

      console.log('[SaveCrop] Updating events table for event id:', event.id)
      const { error: updateError, data: updateData } = await supabase.from('events')
        .update({ poster_url: urlData.publicUrl, fill_frame: fillFrame, focal_x: focalX, focal_y: focalY, poster_offset_x: offsetX, poster_offset_y: offsetY }).eq('id', event.id)
        .select('id, poster_url')
      if (updateError) { console.error('[SaveCrop] DB update error:', updateError); throw updateError }
      console.log('[SaveCrop] DB update success:', updateData)

      setCropMode(false)
      console.log('[SaveCrop] Calling onCropSaved with new URL')
      onCropSaved(urlData.publicUrl)
      // Show undo button for 30 seconds
      setUndoAvailable(true)
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      undoTimerRef.current = setTimeout(() => setUndoAvailable(false), 30_000)
    } catch (e) {
      console.error('[SaveCrop] Caught error:', e)
      setSaveError(String(e))
    } finally {
      setSaving(null)
    }
  }

  // ── Schedule screenshot → more dates ──────────────────────
  // Same extractor the importer uses. Drops accumulate through
  // mergeOccurrences: same date+time collapses, a timeless entry yields to a
  // timed one for that day, two times on one day stay as two showings. The
  // event's own date is held in the merge so it is never duplicated.
  async function ingestSchedule(file: File) {
    setSchedBusy(true); setSchedErr('')
    try {
      const occ = await extractScheduleFromImage({
        base64: await blobToBase64(await resizeForExtraction(file)), mimeType: 'image/jpeg',
      })
      const incoming = (occ || []).filter(o => o.date).map(o => ({ date: o.date, time: o.time || '' }))
      if (!incoming.length) { setSchedErr("Couldn't read any dates from that image."); return }
      const held = [{ date: form.date, time: form.time || '' }, ...extraDates]
      const merged = mergeOccurrences(held, incoming)
      // Whatever matches this event's own slot stays the event; the rest are new.
      setExtraDates(merged.filter(m => !(m.date === form.date && (m.time || '') === (form.time || ''))))
      setSchedDrops(n => n + 1)
    } catch (e) { setSchedErr(friendlyExtractionError(e)) }
    finally { setSchedBusy(false) }
  }

  // ── Info screenshot → the blurb ───────────────────────────
  // Claude Vision reads the screenshot and writes the blurb in Plaster's voice,
  // grounded in what is visible. Only the description is touched — the date,
  // time and venue on this card were reviewed already and are not overwritten
  // by a screenshot.
  async function ingestInfo(file: File) {
    setInfoBusy(true); setInfoErr('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.access_token) throw new Error('Signed out — sign back in and retry.')
      const base64 = await blobToBase64(await resizeForExtraction(file))
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/firecrawl-ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ describeImage: {
          base64, mimeType: 'image/jpeg', title: form.title,
          venue: venues.find(v => v.id === form.venue_id)?.name ?? '',
        } }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error((json as { error?: string }).error || `failed: ${res.status}`)
      const blurb = (json as { blurb?: string | null }).blurb
      if (!blurb) throw new Error("Couldn't read event info from that image — try a clearer screenshot.")
      setPreRewrite(form.description)
      setForm(f => ({ ...f, description: blurb.trim() }))
    } catch (e) { setInfoErr(friendlyExtractionError(e)) }
    finally { setInfoBusy(false) }
  }

  // ── Rewrite the blurb in Plaster's voice ───────────────────
  // Calls the same composeDescription() the ingester uses, so an edited blurb
  // reads like every other one on the wall. It is grounded: it rewrites what
  // is there and never invents a fact that was not already in the text.
  const handleRewrite = async () => {
    setRewriting(true); setSaveError('')
    try {
      const { data, error } = await supabase.functions.invoke('firecrawl-ingest', {
        body: { rewriteDescription: {
          title: form.title,
          venueName: venues.find(v => v.id === form.venue_id)?.name ?? '',
          category: form.category,
          description: form.description,
        } },
      })
      if (error) throw error
      const next = (data as { description?: string })?.description
      if (!next) throw new Error('No rewrite came back')
      setPreRewrite(form.description)
      setForm(f => ({ ...f, description: next }))
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e))
    } finally { setRewriting(false) }
  }

  // ── Status: sold out / cancelled ───────────────────────────
  // These save on tap, not on "Save Details". The moment you need them you are
  // standing outside a venue hearing that the show is off, and the useful
  // interaction is one thumb and no scrolling.
  //
  // They are mutually exclusive, because they describe the same night: a
  // cancelled show cannot also be sold out, and tapping one clears the other
  // rather than leaving a card claiming both.
  //
  // Cancelled marks the row rather than deleting it. Deleting looks tidier and
  // is worse: everyone who RSVP'd loses it from their LINE UP with no
  // explanation, and they are precisely the people who needed telling.
  const [soldOut, setSoldOut] = useState(!!event.sold_out)
  const [cancelled, setCancelled] = useState(!!event.cancelled)

  const setStatus = async (next: { sold_out: boolean; cancelled: boolean }) => {
    const prev = { sold_out: soldOut, cancelled: cancelled }
    setSoldOut(next.sold_out); setCancelled(next.cancelled)   // optimistic
    const { error } = await supabase.from('events').update(next).eq('id', event.id)
    if (error) {
      setSoldOut(prev.sold_out); setCancelled(prev.cancelled) // put it back
      setSaveError(String(error.message ?? error))
      return
    }
    // onCropSaved, NOT onSaved: onSaved closes the panel (it is the "details
    // saved, we're done here" callback), and a status toggle is something you
    // may want to tap twice. onCropSaved refetches the wall and leaves the
    // panel open. It guards on the poster URL it is handed, so calling it with
    // none refreshes without touching the image.
    onCropSaved?.()
  }

  // ── Save Details ───────────────────────────────────────────
  const handleSaveDetails = async () => {
    if (!form.title) return
    setSaving('details'); setSaveError('')
    try {
      // Portland wall clock, not the device's — see portlandTime.ts.
      const timeStr = form.time || '20:00'
      const at = portlandToInstant(form.date, timeStr)
      if (!at) throw new Error('That date and time could not be read')
      // Date and time are what make an occurrence itself, so they are written
      // to this row only — "apply to the run" must never stack the whole series
      // onto one night. Everything else describes the show, so it can travel.
      const { error } = await supabase.from('events').update({
        title: form.title,
        venue_id: form.venue_id || null,
        starts_at: at.toISOString(),
        category: form.category,
        description: form.description,
        time_tbd: !form.time,
      }).eq('id', event.id)
      if (error) throw error

      if (applyToRun && siblingIds.length) {
        const { error: runErr } = await supabase.from('events').update({
          title: form.title,
          venue_id: form.venue_id || null,
          category: form.category,
          description: form.description,
        }).in('id', siblingIds)
        if (runErr) throw runErr
      }

      // Extra dates become siblings of this event, sharing one group so the
      // wall reads them as a single run and a poster replace can cover them all.
      const rows = extraDates
        .map(d => ({ d, at: portlandToInstant(d.date, d.time || timeStr) }))
        .filter((r): r is { d: { date: string; time: string }; at: Date } => !!r.at)
      if (rows.length) {
        const groupId = event.recurrence_group_id ?? crypto.randomUUID()
        if (!event.recurrence_group_id) {
          await supabase.from('events').update({ recurrence_group_id: groupId }).eq('id', event.id)
        }
        const { error: insErr } = await supabase.from('events').insert(rows.map(r => ({
          venue_id: form.venue_id || null,
          title: form.title,
          category: form.category,
          description: form.description,
          poster_url: event.poster_url,
          starts_at: r.at.toISOString(),
          time_tbd: !(r.d.time || form.time),
          fill_frame: fillFrame,
          focal_x: focalX,
          focal_y: focalY,
          recurrence_group_id: groupId,
          view_count: 0,
          like_count: 0,
        })))
        if (insErr) throw insErr
      }
      onSaved()
    } catch (e) {
      setSaveError(String(e))
    } finally {
      setSaving(null)
    }
  }

  // ── Delete Event ───────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteConfirm) { setDeleteConfirm(true); return }
    setSaving('delete'); setSaveError('')
    try {
      // .select('id') makes RLS-blocked deletes detectable — without it a blocked
      // delete returns success-with-0-rows and the modal closes as if it worked.
      const { data, error } = await supabase.from('events').delete().eq('id', event.id).select('id')
      if (error) throw error
      if (!data || data.length === 0) throw new Error('Delete blocked — 0 rows affected (RLS). Are you admin?')
      onSaved()
    } catch (e) {
      setSaveError(String(e))
      setSaving(null)
    }
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9990, background: '#0a0a0a', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>

      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0, paddingTop: 'max(14px, env(safe-area-inset-top))' }}>
        <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>
          Edit Event
        </span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {IS_DEV && (
            <button
              onClick={() => setForm(f => ({
                ...f,
                title: 'DEV: Neon Wolves',
                category: 'Live Music',
                description: 'With special guests The Static Age. $15 adv / $18 door. All ages.',
              }))}
              style={{ padding: '4px 10px', background: 'rgba(234,179,8,0.12)', border: '1px solid rgba(234,179,8,0.3)', borderRadius: 4, color: 'rgba(234,179,8,0.8)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer' }}
            >
              DEV
            </button>
          )}
          <button
            onClick={onClose}
            style={{ padding: '4px 8px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Poster + Crop section */}
      <div style={{ padding: '16px 16px 0', flexShrink: 0 }}>
        {event.poster_url ? (
          <>
            {/* Image with drag handles */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
              {/* Outer flex cell — gives the imgWrap room to size itself */}
              <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'flex-start' }}>
              {/* imgWrap — inline-block so it shrinks to match the exact rendered image size */}
              <div
                ref={imgWrapRef}
                onPointerDown={cropMode ? undefined : e => {
                  const rect = imgRef.current!.getBoundingClientRect()
                  e.currentTarget.setPointerCapture(e.pointerId)
                  offsetDragRef.current = { startX: e.clientX, startY: e.clientY, startOffsetX: offsetX, startOffsetY: offsetY, imgW: rect.width, imgH: rect.height }
                }}
                onPointerMove={cropMode ? undefined : e => {
                  const d = offsetDragRef.current; if (!d) return
                  setOffsetX(Math.round(Math.min(50, Math.max(-50, d.startOffsetX + (e.clientX - d.startX) / d.imgW * 100))))
                  setOffsetY(Math.round(Math.min(50, Math.max(-50, d.startOffsetY + (e.clientY - d.startY) / d.imgH * 100))))
                }}
                onPointerUp={cropMode ? undefined : () => { offsetDragRef.current = null }}
                onDragOver={e => { e.preventDefault(); if (!cropMode) setReplaceDrag(true) }}
                onDragLeave={() => setReplaceDrag(false)}
                onDrop={handleReplaceDrop}
                style={{ position: 'relative', lineHeight: 0, display: 'inline-block', maxWidth: '100%', cursor: cropMode ? 'default' : 'move', touchAction: cropMode ? 'auto' : 'none', userSelect: 'none', outline: replaceDrag ? '2px dashed #A855F7' : 'none', outlineOffset: 2 }}
              >
                <img
                  ref={imgRef}
                  src={event.poster_url}
                  alt={event.title}
                  draggable={false}
                  style={{
                    display: 'block',
                    width: 'auto',
                    height: 'auto',
                    maxWidth: '100%',
                    maxHeight: '42vh',
                    userSelect: 'none',
                    pointerEvents: 'none',
                  }}
                />

                {(replaceDrag || replacing) && !cropMode && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, fontWeight: 700, color: '#fff', background: 'rgba(168,85,247,0.9)', padding: '8px 14px', borderRadius: 8 }}>
                      {replacing ? 'Replacing poster…' : 'Drop to replace poster'}
                    </span>
                  </div>
                )}

                {cropMode && (
                  <>
                    {/* Full-image dark overlay — 4 rects surrounding the crop window */}
                    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                      {/* top strip */}
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: `${editCrop.y * 100}%`, background: 'rgba(0,0,0,0.55)' }} />
                      {/* bottom strip */}
                      <div style={{ position: 'absolute', top: `${(editCrop.y + editCrop.height) * 100}%`, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.55)' }} />
                      {/* left strip */}
                      <div style={{ position: 'absolute', top: `${editCrop.y * 100}%`, left: 0, width: `${editCrop.x * 100}%`, height: `${editCrop.height * 100}%`, background: 'rgba(0,0,0,0.55)' }} />
                      {/* right strip */}
                      <div style={{ position: 'absolute', top: `${editCrop.y * 100}%`, left: `${(editCrop.x + editCrop.width) * 100}%`, right: 0, height: `${editCrop.height * 100}%`, background: 'rgba(0,0,0,0.55)' }} />
                    </div>

                    {/* Crop rect border + 8 handles */}
                    <div style={{
                      position: 'absolute',
                      left: `${editCrop.x * 100}%`,
                      top: `${editCrop.y * 100}%`,
                      width: `${editCrop.width * 100}%`,
                      height: `${editCrop.height * 100}%`,
                      border: '1.5px solid rgba(255,255,255,0.9)',
                      boxSizing: 'border-box',
                    }}>
                      {HANDLES.map(([h, lp, tp, cur]) => (
                        // Outer div = 20×20 touch target (invisible)
                        // Inner div = 12×12 visible white square
                        <div
                          key={h}
                          onMouseDown={e => startDrag(h, e)}
                          onTouchStart={e => startDrag(h, e)}
                          style={{
                            position: 'absolute',
                            width: 20, height: 20,
                            left: `${lp}%`, top: `${tp}%`,
                            transform: 'translate(-50%, -50%)',
                            touchAction: 'none',
                            cursor: cur,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          <div style={{
                            width: 12, height: 12,
                            background: '#fff',
                            border: '1.5px solid rgba(0,0,0,0.45)',
                            borderRadius: 2,
                            pointerEvents: 'none',
                          }} />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              </div> {/* end outer flex cell */}

              {/* Live preview card */}
              {cropMode && (
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, paddingTop: 2 }}>
                  <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Preview</span>
                  {/* Backdrop behind canvas */}
                  <div style={{ position: 'relative', width: 72, height: 108, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
                    <div style={{ position: 'absolute', inset: 0, background: previewBackdrop ?? '#111' }} />
                    <canvas
                      ref={previewCanvasRef}
                      width={72}
                      height={108}
                      style={{ position: 'relative', display: 'block', width: 72, height: 108 }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Recurring event: choose replace scope for the dropped poster */}
            {pendingReplace && groupCount > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14, padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(168,85,247,0.4)', background: 'rgba(168,85,247,0.08)' }}>
                {pendingReplacePreview && (
                  <img src={pendingReplacePreview} alt="" style={{ width: 34, height: 50, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                )}
                <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 12.5, color: 'rgba(255,255,255,0.85)', flex: 1, minWidth: 160 }}>
                  This is a recurring event ({groupCount} dates). Replace the poster on…
                </span>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button onClick={() => applyReplace('all')} disabled={replacing}
                    style={{ padding: '7px 13px', background: '#A855F7', border: 'none', borderRadius: 6, color: '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, fontWeight: 700, cursor: 'pointer', opacity: replacing ? 0.6 : 1 }}>
                    All {groupCount} dates
                  </button>
                  <button onClick={() => applyReplace('one')} disabled={replacing}
                    style={{ padding: '7px 13px', background: 'transparent', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 6, color: 'rgba(255,255,255,0.85)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, fontWeight: 600, cursor: 'pointer', opacity: replacing ? 0.6 : 1 }}>
                    Just this one
                  </button>
                  <button onClick={() => { setPendingReplace(null); setPendingReplacePreview(null); setGroupCount(0) }} disabled={replacing}
                    style={{ padding: '7px 10px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, cursor: 'pointer' }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Crop controls */}
            {cropMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    onClick={() => setEditCrop({ x: 0, y: 0, width: 1, height: 1 })}
                    style={{ padding: '5px 11px', background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 5, color: 'rgba(255,255,255,0.45)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer', flexShrink: 0 }}
                  >
                    Reset
                  </button>
                  <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                    {undoAvailable && (
                      <button
                        onClick={() => {
                          if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
                          setUndoAvailable(false)
                          onUndo()
                        }}
                        style={{ padding: '5px 12px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 5, color: 'rgba(239,68,68,0.8)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                      >
                        Undo ↩
                      </button>
                    )}
                    <button
                      onClick={() => { setCropMode(false); setEditCrop({ x: 0, y: 0, width: 1, height: 1 }) }}
                      style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 5, color: 'rgba(255,255,255,0.35)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveCrop}
                      disabled={saving === 'crop' || !imageFile}
                      style={{ padding: '5px 16px', background: '#A855F7', border: 'none', borderRadius: 5, color: '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, fontWeight: 600, cursor: saving === 'crop' || !imageFile ? 'default' : 'pointer', opacity: saving === 'crop' || !imageFile ? 0.6 : 1 }}
                    >
                      {saving === 'crop' ? 'Saving…' : 'Save Crop'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <button
                  onClick={handleEnterCrop}
                  style={{ padding: '7px 16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 6, color: 'rgba(255,255,255,0.7)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, cursor: 'pointer' }}
                >
                  Adjust Crop
                </button>
                {undoAvailable && (
                  <button
                    onClick={() => {
                      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
                      setUndoAvailable(false)
                      onUndo()
                    }}
                    style={{ padding: '7px 14px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 6, color: 'rgba(239,68,68,0.8)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                  >
                    Undo ↩
                  </button>
                )}
              </div>
            )}
            {/* Offset preview card — visible when not in crop mode */}
            {!cropMode && (
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ position: 'relative', width: 160, height: 240, borderRadius: 8, overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ position: 'absolute', inset: 0, background: offsetBackdrop ?? `linear-gradient(160deg, ${event.color1} 0%, ${event.color2} 100%)` }} />
                  <img
                    src={event.poster_url!}
                    draggable={false}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `translate(${offsetX}%, ${offsetY}%)`, pointerEvents: 'none', userSelect: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
                  <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 9, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>Preview</span>
                  <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.45)', lineHeight: 1.4 }}>Drag poster to reposition</span>
                  <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, color: 'rgba(255,255,255,0.25)', fontVariantNumeric: 'tabular-nums' }}>x {offsetX > 0 ? '+' : ''}{offsetX}% · y {offsetY > 0 ? '+' : ''}{offsetY}%</span>
                  {(offsetX !== 0 || offsetY !== 0) && (
                    <button
                      onClick={() => { setOffsetX(0); setOffsetY(0) }}
                      style={{ marginTop: 2, padding: '3px 8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 4, color: 'rgba(255,255,255,0.35)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, cursor: 'pointer', alignSelf: 'flex-start' }}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: 8, marginBottom: 16 }}>
            <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.25)' }}>No poster image</span>
          </div>
        )}

        {/* Fill frame toggle */}
        {event.poster_url && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}>Fill frame</span>
              <button
                onClick={() => { setFillFrame(v => !v); setShowFocalPanel(false) }}
                style={{ padding: '4px 10px', background: fillFrame ? 'rgba(168,85,247,0.18)' : 'transparent', border: `1px solid ${fillFrame ? 'rgba(168,85,247,0.55)' : 'rgba(255,255,255,0.14)'}`, borderRadius: 4, color: fillFrame ? '#c084fc' : 'rgba(255,255,255,0.35)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 600, cursor: 'pointer', letterSpacing: '0.04em', flexShrink: 0 }}
              >
                {fillFrame ? 'ON' : 'OFF'}
              </button>
              {fillFrame && (
                <button
                  onClick={() => setShowFocalPanel(v => !v)}
                  style={{ padding: '4px 10px', background: showFocalPanel ? 'rgba(255,255,255,0.08)' : 'transparent', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 4, color: 'rgba(255,255,255,0.6)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer', flexShrink: 0 }}
                >
                  {showFocalPanel ? 'Done' : 'Preview & Position'}
                </button>
              )}
              <button
                onClick={handleSaveFillFrame}
                disabled={saving === 'fill_frame'}
                style={{ padding: '4px 10px', background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 4, color: 'rgba(255,255,255,0.4)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: saving === 'fill_frame' ? 'default' : 'pointer', opacity: saving === 'fill_frame' ? 0.6 : 1, flexShrink: 0 }}
              >
                {saving === 'fill_frame' ? 'Saving…' : 'Apply'}
              </button>
              <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, color: 'rgba(255,255,255,0.22)', minWidth: 0 }}>
                {fillFrame ? 'fills card, edges cropped' : 'fits card, backdrop visible'}
              </span>
            </div>
            {fillFrame && showFocalPanel && (
              <div style={{ marginBottom: 16 }}>
                <div
                  onPointerDown={e => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    focalDragRef.current = { startX: e.clientX, startY: e.clientY, startFocalX: focalX, startFocalY: focalY }
                  }}
                  onPointerMove={e => {
                    const d = focalDragRef.current
                    if (!d) return
                    setFocalX(Math.min(1, Math.max(0, d.startFocalX - (e.clientX - d.startX) / 160)))
                    setFocalY(Math.min(1, Math.max(0, d.startFocalY - (e.clientY - d.startY) / 240)))
                  }}
                  onPointerUp={() => { focalDragRef.current = null }}
                  style={{ width: 160, height: 240, overflow: 'hidden', borderRadius: 8, cursor: 'grab', userSelect: 'none', touchAction: 'none', border: '1px solid rgba(255,255,255,0.12)', background: '#111' }}
                >
                  <img
                    src={event.poster_url!}
                    draggable={false}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${focalX * 100}% ${focalY * 100}%`, display: 'block', pointerEvents: 'none', userSelect: 'none' }}
                  />
                </div>
                <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, color: 'rgba(255,255,255,0.3)', display: 'block', marginTop: 5 }}>Drag image to reposition</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '0 16px', flexShrink: 0 }} />

      {/* Details form */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}>

        {/* Title */}
        <div>
          <label style={labelSt}>Title</label>
          <input
            style={inputSt}
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
          />
        </div>

        {/* Venue */}
        <div>
          <label style={labelSt}>Venue</label>
          <select
            style={{ ...inputSt, appearance: 'auto' }}
            value={form.venue_id}
            onChange={e => setForm(f => ({ ...f, venue_id: e.target.value }))}
          >
            <option value="">— select venue —</option>
            {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </div>

        {/* Date + Time */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={labelSt}>Date</label>
            <input
              type="date"
              style={inputSt}
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </div>
          <div>
            <label style={labelSt}>Time</label>
            <input
              type="time"
              style={inputSt}
              value={form.time}
              onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label style={labelSt}>Category</label>
          <select
            style={{ ...inputSt, appearance: 'auto' }}
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Description — with the ingester's own rewriter on hand */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <label style={labelSt}>Description</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {preRewrite !== null && (
                <button
                  onClick={() => { setForm(f => ({ ...f, description: preRewrite })); setPreRewrite(null) }}
                  style={{ background: 'transparent', border: '1px solid rgba(240,236,227,0.25)', borderRadius: 6, padding: '3px 9px', cursor: 'pointer', color: 'rgba(240,236,227,0.55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11 }}
                >
                  Revert
                </button>
              )}
              <button
                onClick={handleRewrite}
                disabled={rewriting || !form.title}
                style={{ background: rewriting ? 'rgba(240,236,227,0.15)' : '#A855F7', border: 'none', borderRadius: 6, padding: '3px 10px', cursor: rewriting ? 'default' : 'pointer', color: rewriting ? 'rgba(240,236,227,0.55)' : '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 700 }}
              >
                {rewriting ? 'Writing…' : 'Rewrite with AI'}
              </button>
            </div>
          </div>
          <textarea
            style={{ ...inputSt, minHeight: 72, resize: 'vertical' }}
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          />
        </div>

        {/* Drop a screenshot of the event page / ticket site / IG caption */}
        <div
          onDragOver={e => { e.preventDefault(); setInfoDrag(true) }}
          onDragLeave={() => setInfoDrag(false)}
          onDrop={async e => {
            e.preventDefault(); e.stopPropagation(); setInfoDrag(false)
            const f = await fileFromDrop(e)
            if (!f) { setInfoErr('That drop had no image — drag the image itself, or drop a saved file.'); return }
            await ingestInfo(f)
          }}
          onClick={() => document.getElementById('edit-info-file')?.click()}
          style={dropSt(infoDrag, infoBusy)}
        >
          <input
            id="edit-info-file" type="file" accept="image/*" style={{ display: 'none' }}
            onChange={async e => { const f = e.target.files?.[0]; if (f) await ingestInfo(f); e.currentTarget.value = '' }}
          />
          <p style={dropTitleSt}>
            {infoBusy ? 'Reading…' : <>Event info image <span style={{ fontWeight: 400, color: 'rgba(240,236,227,0.40)' }}>(optional)</span></>}
          </p>
          {!infoBusy && <p style={dropHintSt}>Screenshot of event page, ticket site, or Instagram caption — rewrites the blurb</p>}
          {infoErr && <p style={{ ...dropHintSt, color: 'rgba(239,68,68,0.85)' }}>{infoErr}</p>}
        </div>

        {/* More dates — each becomes its own event, sharing this poster */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <label style={labelSt}>More dates</label>
            <button
              onClick={() => setExtraDates(d => [...d, { date: form.date, time: form.time }])}
              style={{ background: 'transparent', border: '1px solid rgba(240,236,227,0.25)', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', color: 'rgba(240,236,227,0.65)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 700 }}
            >
              + Add a date
            </button>
          </div>
          <div
            onDragOver={e => { e.preventDefault(); setSchedDrag(true) }}
            onDragLeave={() => setSchedDrag(false)}
            onDrop={async e => {
              e.preventDefault(); e.stopPropagation(); setSchedDrag(false)
              const f = await fileFromDrop(e)
              if (!f) { setSchedErr('That drop had no image — drag the image itself, or drop a saved file.'); return }
              await ingestSchedule(f)
            }}
            onClick={() => document.getElementById('edit-sched-file')?.click()}
            style={{ ...dropSt(schedDrag, schedBusy), marginTop: 6 }}
          >
            <input
              id="edit-sched-file" type="file" accept="image/*" style={{ display: 'none' }}
              onChange={async e => { const f = e.target.files?.[0]; if (f) await ingestSchedule(f); e.currentTarget.value = '' }}
            />
            <p style={dropTitleSt}>{schedBusy ? 'Reading dates…' : 'Drop a run / tour schedule'}</p>
            {!schedBusy && (
              <p style={dropHintSt}>
                {schedDrops > 0
                  ? `${schedDrops} ${schedDrops === 1 ? 'image' : 'images'} read · drop more to keep adding`
                  : 'Pulls every date & time — drop as many images as you need'}
              </p>
            )}
            {schedErr && <p style={{ ...dropHintSt, color: 'rgba(239,68,68,0.85)' }}>{schedErr}</p>}
          </div>

          {extraDates.length === 0 ? (
            <p style={{ margin: '4px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'rgba(240,236,227,0.40)', fontStyle: 'italic' }}>
              Same show on other nights — each gets its own card with this poster.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
              {extraDates.map((d, i) => (
                <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    type="date" value={d.date}
                    onChange={e => setExtraDates(a => a.map((x, j) => j === i ? { ...x, date: e.target.value } : x))}
                    style={{ ...inputSt, flex: 1 }}
                  />
                  <input
                    type="time" value={d.time}
                    onChange={e => setExtraDates(a => a.map((x, j) => j === i ? { ...x, time: e.target.value } : x))}
                    style={{ ...inputSt, width: 110 }}
                  />
                  <button
                    onClick={() => setExtraDates(a => a.filter((_, j) => j !== i))}
                    aria-label="Remove this date"
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(240,236,227,0.40)', fontSize: 18, lineHeight: 1, padding: '0 4px' }}
                  >
                    ×
                  </button>
                </div>
              ))}
              <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'rgba(240,236,227,0.40)' }}>
                Saving adds {extraDates.length} more {extraDates.length === 1 ? 'card' : 'cards'} to the wall.
              </p>
            </div>
          )}
        </div>

        {saveError && (
          <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'rgba(239,68,68,0.8)' }}>
            {saveError}
          </p>
        )}

        {/* This show runs more than once — say how far the edit reaches */}
        {siblingIds.length > 0 && (
          <div style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(168,85,247,0.4)', background: 'rgba(168,85,247,0.08)' }}>
            <p style={{ margin: '0 0 8px', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12.5, color: 'rgba(240,236,227,0.85)' }}>
              This show runs on {siblingIds.length + 1} dates. Save the title, venue, category and description to…
            </p>
            <div style={{ display: 'flex', gap: 6 }}>
              {([[false, 'Just this date'], [true, `All ${siblingIds.length + 1} dates`]] as const).map(([val, label]) => (
                <button
                  key={label}
                  onClick={() => setApplyToRun(val)}
                  style={{
                    flex: 1, padding: '7px 10px', borderRadius: 6, cursor: 'pointer',
                    background: applyToRun === val ? '#A855F7' : 'transparent',
                    border: applyToRun === val ? 'none' : '1px solid rgba(240,236,227,0.25)',
                    color: applyToRun === val ? '#fff' : 'rgba(240,236,227,0.85)',
                    fontFamily: '"Space Grotesk", sans-serif', fontSize: 12,
                    fontWeight: applyToRun === val ? 700 : 600,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <p style={{ margin: '8px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'rgba(240,236,227,0.40)' }}>
              The date and time always stay on this one.
            </p>
          </div>
        )}

        {/* Status — saves on tap */}
        <div style={{ marginBottom: 14 }}>
          <p style={{ margin: '0 0 7px', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(240,236,227,0.40)' }}>
            Status — saves straight away
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setStatus({ sold_out: !soldOut, cancelled: false })}
              style={{
                flex: 1, padding: '11px 10px', borderRadius: 8, cursor: 'pointer',
                background: soldOut ? 'var(--sold-out)' : 'transparent',
                border: soldOut ? 'none' : '1px solid rgba(240,236,227,0.25)',
                color: soldOut ? '#fff' : 'rgba(240,236,227,0.85)',
                fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700,
                fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase',
              }}
            >
              {soldOut ? '✓ Sold out' : 'Sold out'}
            </button>
            <button
              onClick={() => setStatus({ sold_out: false, cancelled: !cancelled })}
              style={{
                flex: 1, padding: '11px 10px', borderRadius: 8, cursor: 'pointer',
                background: cancelled ? 'var(--sold-out)' : 'transparent',
                border: cancelled ? 'none' : '1px solid rgba(240,236,227,0.25)',
                color: cancelled ? '#fff' : 'rgba(240,236,227,0.85)',
                fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700,
                fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase',
              }}
            >
              {cancelled ? '✓ Cancelled' : 'Cancelled'}
            </button>
          </div>
          <p style={{ margin: '7px 0 0', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'rgba(240,236,227,0.40)' }}>
            Tap again to clear. A cancelled show stays on the wall, marked — so anyone who said they’d be there finds out.
          </p>
        </div>

        {/* Save Details */}
        <button
          onClick={handleSaveDetails}
          disabled={saving === 'details' || !form.title}
          style={{ width: '100%', padding: '13px', borderRadius: 10, background: '#A855F7', border: 'none', color: '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 15, fontWeight: 600, cursor: saving === 'details' || !form.title ? 'default' : 'pointer', opacity: saving === 'details' || !form.title ? 0.6 : 1 }}
        >
          {saving === 'details' ? 'Saving…' : 'Save Details'}
        </button>

        {/* Delete Event */}
        <button
          onClick={handleDelete}
          disabled={saving === 'delete'}
          style={{ width: '100%', padding: '13px', borderRadius: 10, background: deleteConfirm ? 'rgba(239,68,68,0.85)' : 'transparent', border: `1px solid ${deleteConfirm ? 'rgba(239,68,68,0.6)' : 'rgba(255,255,255,0.12)'}`, color: deleteConfirm ? '#fff' : 'rgba(239,68,68,0.55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 15, fontWeight: 600, cursor: saving === 'delete' ? 'default' : 'pointer', opacity: saving === 'delete' ? 0.6 : 1 }}
        >
          {saving === 'delete' ? 'Deleting…' : deleteConfirm ? 'Tap again to confirm delete' : 'Delete Event'}
        </button>
      </div>
    </div>
  )
}
