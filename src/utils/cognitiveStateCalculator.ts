/**
 * Cognitive State Calculator
 * Combines all sensor inputs to calculate overall cognitive state
 */

import type { FaceMetrics } from './faceDetection'
import type { AudioMetrics } from './audioAnalysis'
import type { KeyboardMetrics } from './keyboardTracking'

export interface CognitiveState {
  focusScore: number // 0-100
  stressLevel: number // 0-100
  fatigueLevel: number // 0-100
  energyLevel: number // 0-100
  overallScore: number // 0-100
  timestamp: number
  dataQuality: number // 0-100, how confident is this prediction
  activeSensors: string[]
}

/**
 * Calculate cognitive state from all available metrics
 */
export function calculateCognitiveState(
  faceMetrics: FaceMetrics | null,
  audioMetrics: AudioMetrics | null,
  keyboardMetrics: KeyboardMetrics | null
): CognitiveState {
  const timestamp = Date.now()
  const activeSensors: string[] = []

  let focusScore = 50
  let stressLevel = 50
  let fatigueLevel = 50
  let energyLevel = 50

  // Process face metrics - DIRECT FACIAL EXPRESSION ANALYSIS
  if (faceMetrics && faceMetrics.detected) {
    activeSensors.push('face')
    
    // Use expression scores directly for more responsive feedback
    const scores = faceMetrics.expressionScores
    
    // Calculate scores based on facial expression confidence
    const happyConfidence = scores.happy || 0
    const sadConfidence = scores.sad || 0
    const angryConfidence = scores.angry || 0
    const surprisedConfidence = scores.surprised || 0
    const neutralConfidence = scores.neutral || 0
    
    // Energy level: higher energy when happy or surprised, lower when sad or angry
    energyLevel = 25 + (happyConfidence * 40) + (surprisedConfidence * 30) - (sadConfidence * 25) - (angryConfidence * 25) + (neutralConfidence * 10)

    // Stress level: higher for angry, sad, and surprised expressions
    stressLevel = 20 + (angryConfidence * 50) + (sadConfidence * 35) + (surprisedConfidence * 20) - (neutralConfidence * 15) - (happyConfidence * 10)

    // Fatigue level: sad and low energy increase fatigue, angry adds some tension
    fatigueLevel = 28 + (sadConfidence * 40) + (Math.max(0, 1 - energyLevel / 100) * 30) + (angryConfidence * 15)

    // Focus score: based on eye openness and calm/positive expressions
    const eyeOpenness = (faceMetrics.eyeMetrics.rightEyeOpen + faceMetrics.eyeMetrics.leftEyeOpen) / 2
    focusScore = 30 + (eyeOpenness * 40) + (neutralConfidence * 20) + (happyConfidence * 15) - (angryConfidence * 20) - (sadConfidence * 15)
    
    console.log('[CognitiveState] Face detected:', {
      expression: faceMetrics.expression,
      confidence: faceMetrics.confidence,
      scores,
      focusScore,
      stressLevel,
      fatigueLevel,
      energyLevel,
    })
  }
  
  // Process audio metrics (supplementary)
  if (audioMetrics && audioMetrics.isActive) {
    activeSensors.push('microphone')
    
    // Audio-based stress detection
    if (audioMetrics.voiceTone === 'calm') {
      stressLevel = Math.max(0, stressLevel - 15)
      energyLevel = Math.max(0, energyLevel - 5)
    } else if (audioMetrics.voiceTone === 'stressed') {
      stressLevel = Math.min(100, stressLevel + 20)
      focusScore = Math.max(0, focusScore - 10)
    } else if (audioMetrics.voiceTone === 'excited') {
      energyLevel = Math.min(100, energyLevel + 15)
      stressLevel = Math.min(100, stressLevel + 5)
    }
    
    // Pitch and speech rate analysis
    if (audioMetrics.pitch > 250) fatigueLevel = Math.max(0, fatigueLevel - 10)
    if (audioMetrics.speechRate > 160) stressLevel = Math.min(100, stressLevel + 5)
  }
  
  // Process keyboard metrics (supplementary)
  if (keyboardMetrics && keyboardMetrics.isTyping) {
    activeSensors.push('keyboard')
    
    // Typing pattern analysis
    if (keyboardMetrics.accuracy > 95) {
      focusScore = Math.min(100, focusScore + 15)
      fatigueLevel = Math.max(0, fatigueLevel - 5)
    } else if (keyboardMetrics.accuracy < 85) {
      focusScore = Math.max(0, focusScore - 10)
      fatigueLevel = Math.min(100, fatigueLevel + 5)
    }
    
    // Error rate indicates stress/fatigue
    if (keyboardMetrics.errorRate > 10) {
      stressLevel = Math.min(100, stressLevel + 8)
      fatigueLevel = Math.min(100, fatigueLevel + 10)
    }
    
    // Pause duration indicates focus loss
    if (keyboardMetrics.pauseDuration > 30) {
      focusScore = Math.max(0, focusScore - 15)
      fatigueLevel = Math.min(100, fatigueLevel + 10)
    } else if (keyboardMetrics.pauseDuration < 5) {
      focusScore = Math.min(100, focusScore + 8)
    }
  }
  
  // Ensure all scores are 0-100
  focusScore = Math.max(0, Math.min(100, focusScore))
  stressLevel = Math.max(0, Math.min(100, stressLevel))
  fatigueLevel = Math.max(0, Math.min(100, fatigueLevel))
  energyLevel = Math.max(0, Math.min(100, energyLevel))
  
  // Calculate overall score
  const overallScore = Math.round(
    (focusScore * 0.4 + (100 - stressLevel) * 0.35 + energyLevel * 0.25)
  )
  
  // Calculate data quality based on active sensors
  const dataQuality = Math.round((activeSensors.length / 3) * 100)
  
  return {
    focusScore: Math.round(focusScore),
    stressLevel: Math.round(stressLevel),
    fatigueLevel: Math.round(fatigueLevel),
    energyLevel: Math.round(energyLevel),
    overallScore: Math.round(overallScore),
    timestamp,
    dataQuality,
    activeSensors,
  }
}

/**
 * Predict cognitive state for the next 10-15 minutes
 * (Phase 4: Will use LSTM model)
 */
export function predictFutureCognitiveState(
  currentState: CognitiveState,
  historicalStates: CognitiveState[] = []
): CognitiveState {
  // Phase 4: Implement LSTM prediction
  // For now, return simple trend-based prediction
  
  if (historicalStates.length === 0) {
    return currentState
  }
  
  // Calculate average trend
  const recentStates = historicalStates.slice(-6) // Last 6 measurements
  const avgFatigue = recentStates.reduce((sum, s) => sum + s.fatigueLevel, 0) / recentStates.length
  const fatigueChange = currentState.fatigueLevel - avgFatigue
  
  return {
    ...currentState,
    fatigueLevel: Math.min(100, Math.max(0, currentState.fatigueLevel + fatigueChange * 0.5)),
    focusScore: Math.min(100, Math.max(0, currentState.focusScore - fatigueChange * 0.3)),
    timestamp: Date.now() + 15 * 60 * 1000, // 15 minutes in future
  }
}

/**
 * Determine if intervention is needed
 */
export function shouldTriggerIntervention(state: CognitiveState): {
  shouldIntervene: boolean
  reason: string
  suggestedAction: string
} {
  if (state.stressLevel > 75) {
    return {
      shouldIntervene: true,
      reason: 'High stress detected',
      suggestedAction: 'Take a 5-minute break and practice deep breathing',
    }
  }
  
  if (state.fatigueLevel > 80) {
    return {
      shouldIntervene: true,
      reason: 'Fatigue level critical',
      suggestedAction: 'Take a short walk or get some fresh air',
    }
  }
  
  if (state.focusScore < 40) {
    return {
      shouldIntervene: true,
      reason: 'Focus level dropping significantly',
      suggestedAction: 'Switch tasks or take a focused break',
    }
  }
  
  if (state.fatigueLevel > 60 && state.stressLevel > 60) {
    return {
      shouldIntervene: true,
      reason: 'Combined stress and fatigue',
      suggestedAction: 'Take a longer break and hydrate',
    }
  }
  
  return {
    shouldIntervene: false,
    reason: 'Cognitive state is healthy',
    suggestedAction: 'Continue with current activity',
  }
}

export default {
  calculateCognitiveState,
  predictFutureCognitiveState,
  shouldTriggerIntervention,
}
