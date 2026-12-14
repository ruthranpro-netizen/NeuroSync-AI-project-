/**
 * Face Detection & Expression Analysis using MediaPipe Face Mesh
 * Detects facial landmarks and analyzes expressions in real-time
 */

import * as FaceMesh from '@mediapipe/face_mesh'

// Types
export interface FacePrediction {
  start: { x: number; y: number }
  end: { x: number; y: number }
  probability: number[]
}

export interface FaceMetrics {
  detected: boolean
  confidence: number
  faceBox: { x: number; y: number; width: number; height: number } | null
  faceLandmarks: any[]
  expression: string
  expressionScores: Record<string, number>
  eyeMetrics: {
    rightEyeOpen: number
    leftEyeOpen: number
    gazeDirection: number
  }
}

let faceMeshInstance: any = null
let latestResults: any = null

/**
 * Initialize MediaPipe Face Mesh for facial landmark detection
 */
export async function initializeFaceDetector() {
  if (faceMeshInstance) {
    console.log('[FaceDetect] Using existing Face Mesh instance')
    return faceMeshInstance
  }

  try {
    console.log('[FaceDetect] Initializing Face Mesh...')
    
    // Create Face Mesh instance
    const faceMesh = new (FaceMesh as any).FaceMesh({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      }
    })

    // Set options for faster processing
    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.7,  // Increased from 0.5 for better accuracy
      minTrackingConfidence: 0.7,   // Increased from 0.5 for stable tracking
    })

    // Set up callback for results
    faceMesh.onResults((results: any) => {
      latestResults = results
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        console.log(`[FaceDetect] Detected face with ${results.multiFaceLandmarks[0].length} landmarks`)
      }
    })

    faceMeshInstance = faceMesh
    console.log('[FaceDetect] ✅ Face Mesh initialized!')
    return faceMeshInstance
  } catch (error) {
    console.error('[FaceDetect] Failed to initialize Face Mesh:', error)
    throw error
  }
}

/**
 * Detect faces and extract expression from landmarks
 */
export async function detectFaces(videoElement: HTMLVideoElement): Promise<FaceMetrics> {
  if (!videoElement || !faceMeshInstance) {
    console.warn('[FaceDetect] Missing video element or detector')
    return getFallbackMetrics()
  }

  try {
    // Send frame to Face Mesh
    await faceMeshInstance.send({ image: videoElement })

    // Check if we got results
    if (!latestResults || !latestResults.multiFaceLandmarks || latestResults.multiFaceLandmarks.length === 0) {
      return getFallbackMetrics()
    }

    const landmarks = latestResults.multiFaceLandmarks[0]
    console.log('[FaceDetect] Processing landmarks, length:', landmarks.length)

    if (!landmarks || landmarks.length === 0) {
      return getFallbackMetrics()
    }

    // Extract face bounding box from landmarks
    const faceBox = extractFaceBox(landmarks)
    
    // Analyze expression from landmark positions
    const expressionData = analyzeExpression(landmarks)
    
    // Calculate eye metrics
    const eyeMetrics = calculateEyeMetrics(landmarks)

    return {
      detected: true,
      confidence: 0.95,
      faceBox,
      faceLandmarks: landmarks,
      expression: expressionData.expression,
      expressionScores: expressionData.scores,
      eyeMetrics,
    }
  } catch (error) {
    console.error('[FaceDetect] Detection error:', error)
    return getFallbackMetrics()
  }
}

/**
 * Extract bounding box from facial landmarks
 */
function extractFaceBox(landmarks: any[]) {
  let minX = 1, maxX = 0, minY = 1, maxY = 0

  landmarks.forEach((point: any) => {
    if (point.x !== undefined && point.y !== undefined) {
      minX = Math.min(minX, point.x)
      maxX = Math.max(maxX, point.x)
      minY = Math.min(minY, point.y)
      maxY = Math.max(maxY, point.y)
    }
  })

  const width = maxX - minX
  const height = maxY - minY

  if (width <= 0 || height <= 0) return null

  return {
    x: minX,
    y: minY,
    width,
    height,
  }
}

/**
 * Analyze facial expression from landmarks
 * Uses actual geometric analysis of key facial features
 */
function analyzeExpression(landmarks: any[]): {
  expression: string
  scores: Record<string, number>
} {
  try {
    // Key facial landmark indices (MediaPipe Face Mesh)
    const MOUTH_LEFT = 61
    const MOUTH_RIGHT = 291
    const MOUTH_TOP = 13
    const MOUTH_BOTTOM = 14
    const LEFT_EYE_TOP = 159
    const LEFT_EYE_BOTTOM = 145
    const RIGHT_EYE_TOP = 386
    const RIGHT_EYE_BOTTOM = 374
    const NOSE_TIP = 4
    const LEFT_EYEBROW_INNER = 55
    const RIGHT_EYEBROW_INNER = 285

    if (landmarks.length < 300) {
      return {
        expression: 'neutral',
        scores: { neutral: 1, happy: 0, sad: 0, surprised: 0, angry: 0 },
      }
    }

    // Get key points
    const mouthLeft = landmarks[MOUTH_LEFT]
    const mouthRight = landmarks[MOUTH_RIGHT]
    const mouthTop = landmarks[MOUTH_TOP]
    const mouthBottom = landmarks[MOUTH_BOTTOM]
    
    const leftEyeTop = landmarks[LEFT_EYE_TOP]
    const leftEyeBottom = landmarks[LEFT_EYE_BOTTOM]
    const rightEyeTop = landmarks[RIGHT_EYE_TOP]
    const rightEyeBottom = landmarks[RIGHT_EYE_BOTTOM]
    
    const noseTip = landmarks[NOSE_TIP]
    const leftEyebrow = landmarks[LEFT_EYEBROW_INNER]
    const rightEyebrow = landmarks[RIGHT_EYEBROW_INNER]

    // Face bounding box for normalization
    const faceBounds = landmarks.reduce(
      (bounds, point: any) => {
        if (point.x !== undefined && point.y !== undefined) {
          bounds.minX = Math.min(bounds.minX, point.x)
          bounds.maxX = Math.max(bounds.maxX, point.x)
          bounds.minY = Math.min(bounds.minY, point.y)
          bounds.maxY = Math.max(bounds.maxY, point.y)
        }
        return bounds
      },
      { minX: 1, maxX: 0, minY: 1, maxY: 0 }
    )
    const faceHeight = Math.max(0.001, faceBounds.maxY - faceBounds.minY)

    // ===== MOUTH ANALYSIS =====
    const mouthTopY = mouthTop.y
    const mouthBottomY = mouthBottom.y
    const mouthVerticalDistance = mouthBottomY - mouthTopY
    const mouthOpenness = Math.min(1, Math.max(0, (mouthVerticalDistance / faceHeight) * 6))

    const leftCornerY = mouthLeft.y
    const rightCornerY = mouthRight.y
    const cornerY = (leftCornerY + rightCornerY) / 2
    const smileAmount = Math.max(-1, Math.min(1, ((mouthTopY - cornerY) / faceHeight) * 12))
    const frownAmount = Math.max(0, Math.min(1, ((cornerY - mouthTopY) / faceHeight) * 12))

    // ===== EYE ANALYSIS =====
    const leftEyeOpen = Math.max(0, leftEyeBottom.y - leftEyeTop.y)
    const rightEyeOpen = Math.max(0, rightEyeBottom.y - rightEyeTop.y)
    const avgEyeOpen = (leftEyeOpen + rightEyeOpen) / 2
    const eyeOpenScore = Math.min(1, Math.max(0, (avgEyeOpen / faceHeight) * 14))
    const eyeSquint = Math.max(0, 1 - eyeOpenScore)

    // ===== EYEBROW ANALYSIS =====
    const leftBrowHeight = Math.max(0, noseTip.y - leftEyebrow.y)
    const rightBrowHeight = Math.max(0, noseTip.y - rightEyebrow.y)
    const avgBrowHeight = (leftBrowHeight + rightBrowHeight) / 2
    const browRaiseScore = Math.min(1, Math.max(0, (avgBrowHeight / faceHeight) * 8))
    const browLowerScore = Math.min(1, Math.max(0, ((leftEyebrow.y + rightEyebrow.y) / 2 - leftEyeTop.y) / faceHeight * 8))

    // ===== EXPRESSION SCORING =====
    const clamp = (value: number) => Math.max(0, Math.min(1, value))
    const normalizeScores = (raw: Record<string, number>) => {
      const sum = Object.values(raw).reduce((a, b) => a + b, 0)
      if (sum === 0) {
        return { neutral: 1, happy: 0, sad: 0, surprised: 0, angry: 0 }
      }
      const normalized: Record<string, number> = {}
      Object.entries(raw).forEach(([key, val]) => {
        normalized[key] = val / sum
      })
      return normalized
    }

    const happyScore = clamp(smileAmount * 0.85 + mouthOpenness * 0.35 + eyeOpenScore * 0.2)
    const sadScore = clamp(frownAmount * 0.75 + eyeSquint * 0.4 + (0.45 - eyeOpenScore) * 0.35 + browLowerScore * 0.25)
    const surprisedScore = clamp(eyeOpenScore * 0.7 + browRaiseScore * 0.55 + mouthOpenness * 0.45)
    const angryScore = clamp(frownAmount * 0.65 + browLowerScore * 0.65 + eyeSquint * 0.45)
    const neutralScore = clamp(1 - Math.max(happyScore, sadScore, surprisedScore, angryScore) * 1.05)

    const rawScores = {
      happy: happyScore,
      sad: sadScore,
      surprised: surprisedScore,
      angry: angryScore,
      neutral: neutralScore,
    }

    // Normalize scores so they sum to 1 for better representation
    const scores = normalizeScores(rawScores)

    // Determine primary expression - find the highest score
    let expression = 'neutral'
    let maxScore = 0
    Object.entries(scores).forEach(([exp, score]) => {
      // Require minimum threshold for each expression (0.15 = 15%)
      if (score > maxScore && score > 0.15) {
        expression = exp
        maxScore = score
      }
    })

    // Only log every 10 frames to reduce console spam
    if (Math.random() < 0.1) {
      console.log('[FaceDetect] Expression:', expression, 'Score:', maxScore.toFixed(2), 
        'Details:', { happy: scores.happy.toFixed(3), sad: scores.sad.toFixed(3), 
                     surprised: scores.surprised.toFixed(3), angry: scores.angry.toFixed(3), neutral: scores.neutral.toFixed(3) })
    }

    return { expression, scores }
  } catch (error) {
    console.error('[FaceDetect] Expression analysis error:', error)
    return {
      expression: 'neutral',
      scores: { neutral: 1, happy: 0, sad: 0, surprised: 0, angry: 0 },
    }
  }
}

/**
 * Calculate eye metrics from landmarks
 */
function calculateEyeMetrics(landmarks: any[]) {
  try {
    const LEFT_EYE_TOP = 159
    const LEFT_EYE_BOTTOM = 145
    const RIGHT_EYE_TOP = 386
    const RIGHT_EYE_BOTTOM = 374
    const NOSE_TIP = 4

    if (landmarks.length < 400) {
      return {
        rightEyeOpen: 0.5,
        leftEyeOpen: 0.5,
        gazeDirection: 0,
      }
    }

    const leftEyeTop = landmarks[LEFT_EYE_TOP]
    const leftEyeBottom = landmarks[LEFT_EYE_BOTTOM]
    const rightEyeTop = landmarks[RIGHT_EYE_TOP]
    const rightEyeBottom = landmarks[RIGHT_EYE_BOTTOM]
    const nose = landmarks[NOSE_TIP]

    const leftEyeOpen = Math.max(0, leftEyeBottom.y - leftEyeTop.y)
    const rightEyeOpen = Math.max(0, rightEyeBottom.y - rightEyeTop.y)

    const leftEyeOpenness = Math.min(1, Math.max(0, leftEyeOpen * 10))
    const rightEyeOpenness = Math.min(1, Math.max(0, rightEyeOpen * 10))

    const eyeCenterX = ((leftEyeTop.x + leftEyeBottom.x) + (rightEyeTop.x + rightEyeBottom.x)) / 4
    const gazeDirection = Math.max(-1, Math.min(1, (eyeCenterX - nose.x) * 2))

    return {
      rightEyeOpen: rightEyeOpenness,
      leftEyeOpen: leftEyeOpenness,
      gazeDirection,
    }
  } catch (error) {
    console.error('[FaceDetect] Eye metrics error:', error)
    return {
      rightEyeOpen: 0.5,
      leftEyeOpen: 0.5,
      gazeDirection: 0,
    }
  }
}

/**
 * Fallback metrics when detection fails
 */
function getFallbackMetrics(): FaceMetrics {
  return {
    detected: false,
    confidence: 0,
    faceBox: null,
    faceLandmarks: [],
    expression: 'neutral',
    expressionScores: {
      neutral: 1,
      happy: 0,
      sad: 0,
      surprised: 0,
      angry: 0,
    },
    eyeMetrics: {
      rightEyeOpen: 0,
      leftEyeOpen: 0,
      gazeDirection: 0,
    },
  }
}

/**
 * Clean up detector resources
 */
export function cleanupFaceDetector() {
  console.log('[FaceDetect] Cleaning up Face Mesh')
  faceMeshInstance = null
  latestResults = null
}

/**
 * Track blink rate over time
 */
export function trackBlinkRate(
  landmarks: any[],
  history: number[] = []
): { blinkRate: number; history: number[] } {
  if (!landmarks || landmarks.length < 300) {
    return { blinkRate: 0, history }
  }

  const LEFT_EYE = 33
  const RIGHT_EYE = 263
  const leftEye = landmarks[LEFT_EYE]
  const rightEye = landmarks[RIGHT_EYE]

  const eyeDistance = (leftEye.y - rightEye.y) * 100
  history.push(eyeDistance)

  // Keep only last 30 frames
  if (history.length > 30) {
    history.shift()
  }

  // Detect blinks: sudden drop in eye distance
  let blinks = 0
  for (let i = 1; i < history.length; i++) {
    if (history[i] < history[i - 1] * 0.5) {
      blinks++
    }
  }

  const blinkRate = (blinks / (history.length / 30)) * 60 // blinks per minute

  return {
    blinkRate: Math.max(0, blinkRate),
    history,
  }
}
