const TARGET_RATE = 16_000

// Browsers record webm (Chrome, Firefox) or mp4 (Safari). Gemini reliably accepts WAV,
// so decode the recording and re-encode it as small 16 kHz mono PCM.
export async function toSpeechWav(recording: Blob): Promise<Blob> {
  const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const context = new AudioCtx()
  let decoded: AudioBuffer
  try {
    decoded = await context.decodeAudioData(await recording.arrayBuffer())
  } finally {
    void context.close()
  }
  return encodeWav(await resampleToMono(decoded), TARGET_RATE)
}

async function resampleToMono(buffer: AudioBuffer): Promise<Float32Array> {
  try {
    const offline = new OfflineAudioContext(1, Math.ceil(buffer.duration * TARGET_RATE), TARGET_RATE)
    const source = offline.createBufferSource()
    source.buffer = buffer
    source.connect(offline.destination)
    source.start()
    return (await offline.startRendering()).getChannelData(0)
  } catch {
    // Older engines reject low offline sample rates: mix down and interpolate by hand.
    const mono = new Float32Array(buffer.length)
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const channel = buffer.getChannelData(c)
      for (let i = 0; i < channel.length; i++) mono[i] += channel[i] / buffer.numberOfChannels
    }
    const ratio = buffer.sampleRate / TARGET_RATE
    const out = new Float32Array(Math.floor(mono.length / ratio))
    for (let i = 0; i < out.length; i++) {
      const position = i * ratio
      const left = Math.floor(position)
      const right = Math.min(left + 1, mono.length - 1)
      out[i] = mono[left] + (mono[right] - mono[left]) * (position - left)
    }
    return out
  }
}

function encodeWav(samples: Float32Array, sampleRate: number) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const write = (offset: number, text: string) => [...text].forEach((ch, i) => view.setUint8(offset + i, ch.charCodeAt(0)))
  write(0, "RIFF"); view.setUint32(4, 36 + samples.length * 2, true); write(8, "WAVE")
  write(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  write(36, "data"); view.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Blob([view], { type: "audio/wav" })
}
