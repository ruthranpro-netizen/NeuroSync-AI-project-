/**
 * Keyboard Activity Tracking Utility
 * Monitors typing patterns for cognitive state analysis
 */

export interface KeyboardMetrics {
  typingSpeed: number // words per minute
  accuracy: number // 0-100%
  keysPerMinute: number
  errorRate: number // errors per 100 keys
  activityLevel: number // 0-100% based on recent activity
  pauseDuration: number // seconds since last keystroke
  isTyping: boolean
}

export interface KeystrokeEvent {
  timestamp: number
  key: string
  isValid: boolean // false for backspace, delete, etc.
}

// Track keystroke history for calculations
let keystrokes: KeystrokeEvent[] = []
let lastKeystrokeTime = 0
let totalErrors = 0

/**
 * Start keyboard activity tracking
 */
export function startKeyboardTracking() {
  document.addEventListener('keydown', handleKeyDown)
  document.addEventListener('keyup', handleKeyUp)
  console.log('Keyboard tracking started')
  
  // Reset history every minute
  setInterval(() => {
    keystrokes = keystrokes.filter(k => Date.now() - k.timestamp < 60000)
  }, 60000)
}

/**
 * Stop keyboard tracking
 */
export function stopKeyboardTracking() {
  document.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('keyup', handleKeyUp)
  console.log('Keyboard tracking stopped')
}

/**
 * Handle keydown event
 */
function handleKeyDown(event: KeyboardEvent) {
  const now = Date.now()
  
  // Don't track special keys
  const ignoreKeys = ['Control', 'Shift', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Enter']
  if (ignoreKeys.includes(event.key)) return
  
  const isValid = !['Backspace', 'Delete'].includes(event.key)
  
  keystrokes.push({
    timestamp: now,
    key: event.key,
    isValid,
  })
  
  if (!isValid) {
    totalErrors++
  }
  
  lastKeystrokeTime = now
}

/**
 * Handle keyup event (for future keystroke duration analysis)
 */
function handleKeyUp(_event: KeyboardEvent) {
  // Phase 2: Could measure key hold duration here
}

/**
 * Get current keyboard metrics
 */
export function getKeyboardMetrics(): KeyboardMetrics {
  const now = Date.now()
  const recentKeystrokes = keystrokes.filter(k => now - k.timestamp < 60000)
  
  if (recentKeystrokes.length === 0) {
    return getFallbackKeyboardMetrics()
  }
  
  // Calculate typing speed (WPM)
  // Average word length is ~5 characters
  const totalKeys = recentKeystrokes.length
  const timeElapsedMinutes = (now - recentKeystrokes[0].timestamp) / 60000
  const wpm = Math.round((totalKeys / 5) / timeElapsedMinutes)
  
  // Calculate accuracy
  const validKeys = recentKeystrokes.filter(k => k.isValid).length
  const accuracy = (validKeys / totalKeys) * 100
  
  // Calculate error rate
  const errorRate = totalErrors > 0 
    ? (totalErrors / totalKeys) * 100 
    : 0
  
  // Calculate pause duration
  const pauseDuration = (now - lastKeystrokeTime) / 1000
  
  // Calculate activity level (more recent activity = higher level)
  const recentThreshold = 30000 // 30 seconds
  const recentActivity = recentKeystrokes.filter(k => now - k.timestamp < recentThreshold).length
  const activityLevel = Math.min(100, (recentActivity / 10) * 100)
  
  return {
    typingSpeed: wpm,
    accuracy: Math.min(100, accuracy),
    keysPerMinute: Math.round(totalKeys / timeElapsedMinutes),
    errorRate: errorRate,
    activityLevel: activityLevel,
    pauseDuration: pauseDuration,
    isTyping: pauseDuration < 5, // User is typing if last keystroke was < 5s ago
  }
}

/**
 * Calculate typing pattern for cognitive state
 * Returns focus level based on typing consistency
 */
export function calculateTypingPattern(): {
  focusLevel: number
  consistency: number
  distractionIndicator: number
} {
  const metrics = getKeyboardMetrics()
  
  // Consistent typing = better focus
  const consistency = metrics.accuracy > 90 ? 100 : Math.round(metrics.accuracy)
  
  // Low pause duration = better focus
  const pausePenalty = Math.min(100, metrics.pauseDuration * 10)
  const focusLevel = Math.max(0, 100 - pausePenalty)
  
  // High error rate = distraction
  const distractionIndicator = metrics.errorRate > 20 ? 100 : metrics.errorRate * 5
  
  return {
    focusLevel: Math.round(focusLevel),
    consistency: consistency,
    distractionIndicator: Math.round(distractionIndicator),
  }
}

/**
 * Fallback metrics
 */
function getFallbackKeyboardMetrics(): KeyboardMetrics {
  return {
    typingSpeed: 0,
    accuracy: 0,
    keysPerMinute: 0,
    errorRate: 0,
    activityLevel: 0,
    pauseDuration: Infinity,
    isTyping: false,
  }
}

export default {
  startKeyboardTracking,
  stopKeyboardTracking,
  getKeyboardMetrics,
  calculateTypingPattern,
}
