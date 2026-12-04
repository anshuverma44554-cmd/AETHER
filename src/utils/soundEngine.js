/**
 * Lightweight, lazy-loading Web Audio engine for AETHER.
 * - Zero audio fetched or decoded on load when sound is OFF (default).
 * - Decoded AudioBuffers cached and reused per cue.
 * - Per-lane voice choke + cooldown gating prevents overlapping sound clutter.
 * - Missing or unplayable assets fail silently with zero console/runtime disruption.
 */

const SOUND_SPECS = {
  toggleOn: {
    url: `${import.meta.env.BASE_URL}audio/toggle-on.wav`,
    gain: 0.42,
    cooldownMs: 120,
    lane: 'ui',
  },
  hover: {
    url: `${import.meta.env.BASE_URL}audio/hover.wav`,
    gain: 0.28,
    cooldownMs: 70,
    lane: 'hover',
  },
  click: {
    url: `${import.meta.env.BASE_URL}audio/click.wav`,
    gain: 0.34,
    cooldownMs: 65,
    lane: 'ui',
  },
  nav: {
    url: `${import.meta.env.BASE_URL}audio/nav.wav`,
    gain: 0.34,
    cooldownMs: 110,
    lane: 'ui',
  },
  cardHover: {
    url: `${import.meta.env.BASE_URL}audio/card-hover.wav`,
    gain: 0.26,
    cooldownMs: 110,
    lane: 'hover',
  },
  cardOpen: {
    url: `${import.meta.env.BASE_URL}audio/card-open.wav`,
    gain: 0.42,
    cooldownMs: 140,
    lane: 'fx',
  },
  shatter: {
    url: `${import.meta.env.BASE_URL}audio/shatter.wav`,
    gain: 0.48,
    cooldownMs: 180,
    lane: 'fx',
  },
  shatterReset: {
    url: `${import.meta.env.BASE_URL}audio/shatter-reset.wav`,
    gain: 0.38,
    cooldownMs: 160,
    lane: 'fx',
  },
  transition: {
    url: `${import.meta.env.BASE_URL}audio/transition.wav`,
    gain: 0.36,
    cooldownMs: 120,
    lane: 'fx',
  },
  copy: {
    url: `${import.meta.env.BASE_URL}audio/copy.wav`,
    gain: 0.38,
    cooldownMs: 120,
    lane: 'ui',
  },
  soundtrack: {
    url: `${import.meta.env.BASE_URL}audio/aether-soundtrack.wav`,
    gain: 0.28,
    cooldownMs: 0,
    lane: 'ambient',
  },
}

const CORE_CUES = ['toggleOn', 'hover', 'click', 'nav']
const LAB_CUES = ['cardHover', 'cardOpen', 'shatter', 'shatterReset', 'transition', 'copy']

class AetherSoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.compressor = null
    this.enabled = false
    this.unlocked = false
    this.buffers = new Map()
    this.pendingLoads = new Map()
    this.failedCues = new Set()
    this.lastPlayedAt = new Map()
    this.activeLaneVoice = new Map()
    this.ambientVoice = null
    this.ambientEpoch = 0
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    if (this.ctx) return this.ctx

    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null

    try {
      const ctx = new AudioCtx({ latencyHint: 'interactive' })
      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -16
      compressor.knee.value = 18
      compressor.ratio.value = 4
      compressor.attack.value = 0.003
      compressor.release.value = 0.14

      const masterGain = ctx.createGain()
      masterGain.gain.value = this.enabled ? 0.75 : 0

      compressor.connect(masterGain)
      masterGain.connect(ctx.destination)

      this.ctx = ctx
      this.compressor = compressor
      this.masterGain = masterGain
      return ctx
    } catch {
      return null
    }
  }

  syncPreference(nextEnabled) {
    this.enabled = Boolean(nextEnabled)
    if (!this.enabled) {
      this.setEnabled(false)
    }
  }

  unlockFromGesture() {
    if (!this.enabled) return false
    const ctx = this.ensureContext()
    if (!ctx) return false

    this.unlocked = true
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    if (this.masterGain) {
      const now = ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(0.75, now, 0.015)
    }
    void this.ensureAmbientLoop()
    return true
  }

  setEnabled(nextEnabled) {
    const active = Boolean(nextEnabled)
    this.enabled = active
    this.ambientEpoch += 1

    if (!active) {
      this.stopAmbientLoop()
      this.stopAllVoices()
      if (this.ctx && this.masterGain) {
        try {
          const now = this.ctx.currentTime
          this.masterGain.gain.cancelScheduledValues(now)
          this.masterGain.gain.setTargetAtTime(0, now, 0.01)
          if (this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {})
          }
        } catch {
          // Ignore audio state errors on teardown
        }
      }
      return
    }

    // Enabling happens directly inside a user toggle gesture
    this.unlockFromGesture()
    this.preloadCore()
  }

  async ensureAmbientLoop() {
    if (
      !this.enabled ||
      !this.unlocked ||
      this.ambientVoice ||
      this.failedCues.has('soundtrack')
    ) {
      return
    }

    const epoch = this.ambientEpoch
    const buffer = await this.loadCue('soundtrack')
    if (
      !buffer ||
      epoch !== this.ambientEpoch ||
      !this.enabled ||
      !this.unlocked ||
      this.ambientVoice ||
      !this.ctx ||
      !this.masterGain
    ) {
      return
    }

    try {
      const ctx = this.ctx
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true

      const ambientGain = ctx.createGain()
      const now = ctx.currentTime
      ambientGain.gain.setValueAtTime(0.0001, now)
      ambientGain.gain.setTargetAtTime(SOUND_SPECS.soundtrack.gain, now, 0.48)

      source.connect(ambientGain)
      ambientGain.connect(this.masterGain)

      const record = { source, gainNode: ambientGain, ctx }
      this.ambientVoice = record

      source.onended = () => {
        if (this.ambientVoice === record) {
          this.ambientVoice = null
        }
        try {
          source.disconnect()
          ambientGain.disconnect()
        } catch {
          // Ignore teardown errors
        }
      }

      source.start(0)
    } catch {
      // Gracefully ignore playback exceptions
    }
  }

  stopAmbientLoop() {
    const active = this.ambientVoice
    if (!active) return
    this.ambientVoice = null

    try {
      const { source, gainNode, ctx } = active
      const now = ctx.currentTime
      gainNode.gain.cancelScheduledValues(now)
      gainNode.gain.setValueAtTime(gainNode.gain.value, now)
      gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.04)
      source.stop(now + 0.045)
    } catch {
      // Ignore already stopped source
    }
  }

  stopLaneVoice(lane) {
    const active = this.activeLaneVoice.get(lane)
    if (!active) return
    this.activeLaneVoice.delete(lane)

    try {
      const { source, gainNode, ctx } = active
      const now = ctx.currentTime
      gainNode.gain.cancelScheduledValues(now)
      gainNode.gain.setValueAtTime(gainNode.gain.value, now)
      gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.014)
      source.stop(now + 0.018)
    } catch {
      // Source may have already finished naturally
    }
  }

  stopAllVoices() {
    for (const lane of Array.from(this.activeLaneVoice.keys())) {
      this.stopLaneVoice(lane)
    }
  }

  async loadCue(cue) {
    const spec = SOUND_SPECS[cue]
    if (!spec || this.failedCues.has(cue)) return null

    const cached = this.buffers.get(cue)
    if (cached) return cached

    const inFlight = this.pendingLoads.get(cue)
    if (inFlight) return inFlight

    const ctx = this.ensureContext()
    if (!ctx) return null

    const promise = (async () => {
      try {
        const res = await fetch(spec.url, { cache: 'force-cache' })
        if (!res.ok) {
          this.failedCues.add(cue)
          return null
        }
        const arrayBuf = await res.arrayBuffer()
        const decoded = await ctx.decodeAudioData(arrayBuf)
        this.buffers.set(cue, decoded)
        return decoded
      } catch {
        this.failedCues.add(cue)
        return null
      } finally {
        this.pendingLoads.delete(cue)
      }
    })()

    this.pendingLoads.set(cue, promise)
    return promise
  }

  preloadCore() {
    if (!this.enabled) return
    CORE_CUES.forEach((cue) => {
      void this.loadCue(cue)
    })
  }

  preloadLabs() {
    if (!this.enabled) return
    LAB_CUES.forEach((cue) => {
      void this.loadCue(cue)
    })
  }

  playBuffer(cue, buffer) {
    if (!this.enabled || !this.unlocked || !this.ctx || !this.compressor || !buffer) {
      return
    }
    const spec = SOUND_SPECS[cue]
    if (!spec) return

    try {
      const ctx = this.ctx
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {})
      }

      // Prevent overlapping voices in the same lane
      this.stopLaneVoice(spec.lane)

      const source = ctx.createBufferSource()
      source.buffer = buffer

      const voiceGain = ctx.createGain()
      voiceGain.gain.value = spec.gain

      source.connect(voiceGain)
      voiceGain.connect(this.compressor)

      const voiceRecord = { source, gainNode: voiceGain, ctx }
      this.activeLaneVoice.set(spec.lane, voiceRecord)

      source.onended = () => {
        if (this.activeLaneVoice.get(spec.lane) === voiceRecord) {
          this.activeLaneVoice.delete(spec.lane)
        }
        try {
          source.disconnect()
          voiceGain.disconnect()
        } catch {
          // Ignore cleanup errors
        }
      }

      source.start(0)
    } catch {
      // Gracefully ignore playback exceptions
    }
  }

  play(cue, { fromGesture = false } = {}) {
    if (!this.enabled) return
    const spec = SOUND_SPECS[cue]
    if (!spec || this.failedCues.has(cue)) return

    if (fromGesture) {
      this.unlockFromGesture()
    }
    if (!this.unlocked) return

    const nowMs = performance.now()
    const lastMs = this.lastPlayedAt.get(cue) ?? -Infinity
    if (nowMs - lastMs < spec.cooldownMs) return
    this.lastPlayedAt.set(cue, nowMs)

    const cached = this.buffers.get(cue)
    if (cached) {
      this.playBuffer(cue, cached)
      return
    }

    // Lazy fetch + play once ready (skipped if user muted before decode finishes)
    void this.loadCue(cue).then((decoded) => {
      if (decoded && this.enabled && this.unlocked) {
        this.playBuffer(cue, decoded)
      }
    })
  }
}

export const soundEngine = new AetherSoundEngine()
