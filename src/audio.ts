let context: AudioContext | undefined

// Called only from explicit user actions. No external files or microphone.
export function playChime(notes = [523, 659]) {
  try {
    context ??= new AudioContext()
    const ctx = context
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    notes.forEach((frequency, i) => {
      const start = ctx.currentTime + i * 0.075
      const gain = ctx.createGain()
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.055, start + 0.009)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.34)
    })
  } catch {
    // Sound is optional in browsers without Web Audio.
  }
}
