/**
 * Audio Analysis Utility
 * Processes microphone input for voice stress and tone analysis
 */

export interface AudioMetrics {
  isActive: boolean
  volume: number // dB level
  pitch: number // Hz
  speechRate: number // words per minute
  silence: number // percentage of silence
  voiceTone: 'calm' | 'neutral' | 'stressed' | 'excited'
  confidence: number
}

/**
 * Initialize audio context and microphone stream
 */
export async function initializeAudioCapture(): Promise<AudioContext | null> {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: false, // We want to measure actual volume
      }
    })

    // Create source for future audio analysis
    audioContext.createMediaStreamSource(stream)
    console.log('Audio capture initialized')
    return audioContext
  } catch (error) {
    console.error('Failed to initialize audio capture:', error)
    return null
  }
}

/**
 * Analyze audio stream for metrics
 */
export async function analyzeAudio(audioContext: AudioContext | null): Promise<AudioMetrics> {
  if (!audioContext) {
    return getFallbackAudioMetrics()
  }

  try {
    // Phase 2: Implement actual audio analysis
    // Use Web Audio API to:
    // 1. Calculate RMS (root mean square) for volume
    // 2. Use FFT for frequency analysis and pitch detection
    // 3. Detect silence periods
    // 4. Analyze speech rate
    
    const metrics = simulateAudioAnalysis()
    return metrics
  } catch (error) {
    console.error('Audio analysis error:', error)
    return getFallbackAudioMetrics()
  }
}

/**
 * Detect voice stress level (0-100)
 */
export function detectVoiceStress(audioMetrics: AudioMetrics): number {
  // Phase 2: Implement stress detection from:
  // - Pitch variations (higher pitch = more stress)
  // - Speech rate (faster = more stress)
  // - Silence gaps (more gaps = hesitation = stress)
  
  let stressScore = 0
  
  // Higher pitch increases stress score
  if (audioMetrics.pitch > 200) stressScore += 20
  
  // Faster speech increases stress
  if (audioMetrics.speechRate > 150) stressScore += 30
  
  // More silence indicates hesitation
  if (audioMetrics.silence > 30) stressScore += 25
  
  // Lower confidence = stress
  stressScore += (1 - audioMetrics.confidence) * 25
  
  return Math.min(100, stressScore)
}

/**
 * Detect voice tone
 */
export function detectVoiceTone(metrics: AudioMetrics): 'calm' | 'neutral' | 'stressed' | 'excited' {
  const stressLevel = detectVoiceStress(metrics)
  
  if (metrics.pitch > 250 && metrics.speechRate > 160) return 'excited'
  if (stressLevel > 70) return 'stressed'
  if (stressLevel < 30) return 'calm'
  return 'neutral'
}

/**
 * Simulated audio analysis for Phase 1 demo
 */
function simulateAudioAnalysis(): AudioMetrics {
  // Audio analysis is not implemented yet, so return stable neutral metrics.
  return {
    isActive: false,
    volume: 0,
    pitch: 0,
    speechRate: 0,
    silence: 100,
    voiceTone: 'neutral',
    confidence: 0,
  }
}

/**
 * Fallback metrics when audio is unavailable
 */
function getFallbackAudioMetrics(): AudioMetrics {
  return {
    isActive: false,
    volume: 0,
    pitch: 0,
    speechRate: 0,
    silence: 100,
    voiceTone: 'neutral',
    confidence: 0,
  }
}

export default {
  initializeAudioCapture,
  analyzeAudio,
  detectVoiceStress,
  detectVoiceTone,
}
