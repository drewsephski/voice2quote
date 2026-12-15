"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Mic, Square } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { toSpeechWav } from "./wav"

const MAX_SECONDS = 90
const MIN_SECONDS = 2
// Safari records mp4; Chrome and Firefox record webm.
const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4;codecs=mp4a.40.2", "audio/mp4"]

type Phase = "idle" | "starting" | "recording" | "processing"

const subscribeNever = () => () => {}
const canRecord = () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export function QuoteCapture() {
  const router = useRouter()
  const recordingSupported = useSyncExternalStore(subscribeNever, canRecord, () => true)
  const [phase, setPhase] = useState<Phase>("idle")
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState("")
  const detailsRef = useRef<HTMLTextAreaElement>(null)
  const session = useRef<{ recorder: MediaRecorder; stream: MediaStream; timer: number; discard: boolean } | null>(null)

  useEffect(() => () => {
    const current = session.current
    if (!current) return
    current.discard = true
    window.clearInterval(current.timer)
    if (current.recorder.state !== "inactive") current.recorder.stop()
    current.stream.getTracks().forEach((track) => track.stop())
  }, [])

  async function submit(body: FormData) {
    setPhase("processing")
    setError(null)
    try {
      const response = await fetch("/api/ai/parse-quote", { method: "POST", body })
      const result = await response.json().catch(() => ({})) as { id?: string; error?: string; code?: string }
      if (response.ok && result.id) {
        router.replace(`/quotes/${result.id}`)
        return
      }
      if (result.code === "setup_required") router.push("/settings")
      setError(result.error ?? "We couldn’t create your quote. Please try again.")
    } catch {
      setError("You appear to be offline. Check your connection and try again.")
    }
    setPhase("idle")
  }

  async function handleRecording(recording: Blob, seconds: number) {
    if (seconds < MIN_SECONDS || recording.size === 0) {
      setPhase("idle")
      setError("That recording was too short. Describe the job, then tap stop.")
      return
    }
    setPhase("processing")
    let wav: Blob
    try {
      wav = await toSpeechWav(recording)
    } catch {
      setPhase("idle")
      setError("We couldn’t process that recording. Try again, or type the job details below.")
      return
    }
    const body = new FormData()
    body.append("audio", wav, "job-notes.wav")
    await submit(body)
  }

  async function startRecording() {
    setError(null)
    setPhase("starting")
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    } catch (err) {
      setPhase("idle")
      const denied = err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "SecurityError")
      setError(denied
        ? "Microphone access is blocked. Allow it in your browser settings, or type the job details below."
        : "We couldn’t find a microphone. Type the job details below instead.")
      detailsRef.current?.focus()
      return
    }

    const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type))
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    const chunks: Blob[] = []
    const startedAt = Date.now()

    recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data) }
    recorder.onstop = () => {
      const current = session.current
      session.current = null
      stream.getTracks().forEach((track) => track.stop())
      if (current) window.clearInterval(current.timer)
      if (current?.discard) return
      const recording = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" })
      void handleRecording(recording, (Date.now() - startedAt) / 1000)
    }

    const timer = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000)
      setElapsed(seconds)
      if (seconds >= MAX_SECONDS && recorder.state === "recording") recorder.stop()
    }, 250)

    session.current = { recorder, stream, timer, discard: false }
    setElapsed(0)
    recorder.start(1000)
    setPhase("recording")
  }

  function stopRecording() {
    const recorder = session.current?.recorder
    if (recorder && recorder.state === "recording") recorder.stop()
  }

  if (phase === "processing") {
    return <div role="status" className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center ring-1 ring-border">
      <Loader2 className="size-10 motion-safe:animate-spin" aria-hidden="true" />
      <p className="text-lg font-bold">Building your quote…</p>
      <p className="text-sm text-muted-foreground">This usually takes a few seconds.</p>
    </div>
  }

  const recording = phase === "recording"

  return <div className="grid gap-8">
    {recordingSupported
      ? <section aria-label="Voice recording" className="flex flex-col items-center pt-4">
          <div className="relative">
            {recording && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-red-500/40 motion-safe:animate-ping" />}
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={phase === "starting"}
              aria-label={recording ? "Stop recording" : "Start recording"}
              className={cn(
                "relative grid size-36 place-items-center rounded-full shadow-[0_20px_40px_-14px_rgb(19_35_58/0.5)] transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/60 disabled:opacity-60",
                recording ? "bg-red-600 text-white" : "bg-hivis text-ink hover:bg-hivis/90",
              )}
            >
              {recording ? <Square className="size-10 fill-current" aria-hidden="true" /> : <Mic className="size-14" aria-hidden="true" />}
            </button>
          </div>
          <p className="wide mt-6 text-2xl font-bold tabular-nums" aria-live="polite">
            {recording ? clock(elapsed) : phase === "starting" ? "Starting…" : "Tap to record"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {recording ? `Tap to stop · ${clock(MAX_SECONDS - Math.min(elapsed, MAX_SECONDS))} left` : "About 10 seconds is plenty"}
          </p>
        </section>
      : <p className="rounded-xl bg-muted px-4 py-3 text-sm">Voice recording isn’t available in this browser. Type the job details below.</p>}

    {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}

    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (details.trim().length < 10) {
          setError("Add a few more details about the job.")
          detailsRef.current?.focus()
          return
        }
        const body = new FormData()
        body.append("text", details.trim())
        void submit(body)
      }}
    >
      <label htmlFor="job-details" className="text-sm font-medium">Or type/paste job details</label>
      <Textarea
        id="job-details"
        ref={detailsRef}
        value={details}
        onChange={(event) => setDetails(event.target.value)}
        maxLength={5000}
        rows={4}
        disabled={recording}
        placeholder="Maria Lopez. Replace 50-gallon water heater: unit $1,400, 4 hours labor at $110/hr, $75 haul-away."
        className="min-h-28 rounded-xl bg-card px-3.5 py-3"
      />
      <Button type="submit" variant="outline" className="h-12 rounded-xl text-base font-bold" disabled={recording || phase === "starting"}>Create quote</Button>
    </form>
  </div>
}
