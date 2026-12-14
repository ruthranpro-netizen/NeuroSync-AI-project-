/**
 * Real-Time Emotion Detection using TensorFlow.js
 * Loads trained CNN model and performs live inference
 */

import * as tf from '@tensorflow/tfjs'
import '@tensorflow/tfjs-backend-webgl'

export interface EmotionPrediction {
  emotion: string
  confidence: number
  scores: Record<string, number>
  processingTime: number
}

let emotionModel: tf.GraphModel | any = null
let emotionClasses: string[] = ['neutral', 'happy', 'sad', 'angry', 'surprised']
let modelReady = false

/**
 * Load trained emotion model
 */
export async function loadEmotionModel(): Promise<boolean> {
  try {
    console.log('[EmotionDetect] Attempting to load trained model...')
    
    // Get base URL dynamically to support network access
    const baseURL = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.hostname}:${window.location.port || (window.location.protocol === 'https:' ? 443 : 80)}` : 'http://localhost:8000'
    
    // Try to load from public/models/ (user-trained model)
    const modelPath = `${baseURL}/models/emotion_model/model.json`
    const metadataPath = `${baseURL}/models/emotion_model/metadata.json`
    
    try {
      // Fetch metadata first
      const metadataResponse = await fetch(metadataPath)
      if (metadataResponse.ok) {
        const metadata = await metadataResponse.json()
        emotionClasses = metadata.emotions || emotionClasses
        console.log('[EmotionDetect] Loaded emotion classes:', emotionClasses)
      }
      
      // Load model
      emotionModel = await tf.loadGraphModel(modelPath)
      console.log('[EmotionDetect] ✅ Trained model loaded successfully')
      modelReady = true
      return true
    } catch (loadError) {
      console.warn('[EmotionDetect] Trained model not found, using fallback', loadError)
      modelReady = false
      return false
    }
  } catch (error) {
    console.error('[EmotionDetect] Failed to load model:', error)
    modelReady = false
    return false
  }
}

/**
 * Preprocess face image for model input
 */
function preprocessFaceImage(faceImage: HTMLCanvasElement): tf.Tensor {
  return tf.tidy(() => {
    // Convert canvas to tensor
    let tensor = tf.browser.fromPixels(faceImage)
    
    // Convert to grayscale (average RGB channels)
    if (tensor.shape[2] === 3) {
      tensor = tf.image.rgbToGrayscale(tensor)
    } else if (tensor.shape[2] === 4) {
      // If RGBA, first convert to RGB then to grayscale
      const rgb = tf.slice(tensor, [0, 0, 0], [-1, -1, 3])
      tensor = tf.image.rgbToGrayscale(rgb)
    }
    
    // Resize to 48x48 (model input size)
    tensor = tf.image.resizeBilinear(tensor, [48, 48])
    
    // Normalize to [0, 1]
    tensor = tf.cast(tensor, 'float32').div(tf.scalar(255))
    
    // Add batch dimension
    tensor = tensor.expandDims(0)
    
    return tensor
  })
}

/**
 * Extract face region from video frame
 */
export function extractFaceRegion(
  canvas: HTMLCanvasElement,
  faceBox: { x: number; y: number; width: number; height: number } | null
): HTMLCanvasElement | null {
  if (!faceBox) return null
  
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    
    // Create face region canvas
    const faceCanvas = document.createElement('canvas')
    faceCanvas.width = 48
    faceCanvas.height = 48
    const faceCtx = faceCanvas.getContext('2d')
    if (!faceCtx) return null
    
    // Get original canvas dimensions
    const originalWidth = canvas.width
    const originalHeight = canvas.height
    
    // Extract face region
    const sx = faceBox.x * originalWidth
    const sy = faceBox.y * originalHeight
    const sw = faceBox.width * originalWidth
    const sh = faceBox.height * originalHeight
    
    // Draw and resize to 48x48
    faceCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, 48, 48)
    
    return faceCanvas
  } catch (error) {
    console.warn('[EmotionDetect] Face extraction error:', error)
    return null
  }
}

/**
 * Classify emotion from face image
 */
export async function classifyEmotionFromFace(
  faceCanvas: HTMLCanvasElement
): Promise<EmotionPrediction> {
  const startTime = performance.now()
  
  try {
    if (!emotionModel || !modelReady) {
      return getDefaultPrediction()
    }
    
    const inputTensor = preprocessFaceImage(faceCanvas)
    
    // Run inference
    const output = emotionModel.predict(inputTensor) as tf.Tensor
    const predictions = await output.data()
    
    // Get confidence scores
    const scores: Record<string, number> = {}
    let maxScore = 0
    let predictedEmotion = emotionClasses[0]
    
    for (let i = 0; i < emotionClasses.length; i++) {
      const score = Math.min(1, predictions[i])
      scores[emotionClasses[i]] = score
      
      if (score > maxScore) {
        maxScore = score
        predictedEmotion = emotionClasses[i]
      }
    }
    
    // Cleanup
    inputTensor.dispose()
    output.dispose()
    
    const processingTime = performance.now() - startTime
    
    return {
      emotion: predictedEmotion,
      confidence: maxScore,
      scores,
      processingTime,
    }
  } catch (error) {
    console.error('[EmotionDetect] Classification error:', error)
    return getDefaultPrediction()
  }
}

/**
 * Get default prediction (fallback)
 */
function getDefaultPrediction(): EmotionPrediction {
  return {
    emotion: 'neutral',
    confidence: 0.5,
    scores: {
      neutral: 0.5,
      happy: 0.2,
      sad: 0.1,
      angry: 0.1,
      surprised: 0.1,
    },
    processingTime: 0,
  }
}

/**
 * Convert emotion scores format
 */
export function convertToFivEmotions(
  scores: Record<string, number>
): Record<string, number> {
  const result: Record<string, number> = {}
  
  // Map emotions to 5 basic ones
  result.happy = (scores.happy || 0)
  result.sad = (scores.sad || 0)
  result.angry = (scores.angry || 0)
  result.surprised = (scores.surprised || 0)
  result.neutral = (scores.neutral || 0)
  
  // Handle additional emotions if present
  if (scores.disgust !== undefined) {
    result.angry = Math.max(result.angry, scores.disgust * 0.7)
  }
  if (scores.fear !== undefined) {
    result.surprised = Math.max(result.surprised, scores.fear * 0.6)
    result.sad = Math.max(result.sad, scores.fear * 0.4)
  }
  
  return result
}

/**
 * Get emotion color for UI display
 */
export function getEmotionColor(emotion: string): string {
  const colors: Record<string, string> = {
    happy: 'rgb(34, 197, 94)',      // Green
    sad: 'rgb(59, 130, 246)',       // Blue
    angry: 'rgb(239, 68, 68)',      // Red
    surprised: 'rgb(249, 115, 22)', // Orange
    neutral: 'rgb(148, 163, 184)',  // Slate
    fear: 'rgb(139, 92, 246)',      // Purple
    disgust: 'rgb(168, 85, 247)',   // Purple
  }
  return colors[emotion] || colors.neutral
}

/**
 * Initialize emotion detection system
 */
export async function initializeEmotionDetection(): Promise<{ ready: boolean; usingModel: boolean }> {
  console.log('[EmotionDetect] Initializing emotion detection...')
  
  try {
    // Set WebGL backend for faster inference
    await tf.setBackend('webgl')
    await tf.ready()
    console.log('[EmotionDetect] TensorFlow.js backend ready:', tf.getBackend())
    
    // Try to load trained model
    const modelLoaded = await loadEmotionModel()
    
    if (modelLoaded) {
      console.log('[EmotionDetect] ✅ Using trained CNN model')
      return { ready: true, usingModel: true }
    } else {
      console.log('[EmotionDetect] ⚠️  Using geometric analysis fallback')
      return { ready: true, usingModel: false }
    }
  } catch (error) {
    console.error('[EmotionDetect] Initialization error:', error)
    return { ready: false, usingModel: false }
  }
}

/**
 * Get available emotions
 */
export function getAvailableEmotions(): string[] {
  return emotionClasses
}

/**
 * Check if model is ready
 */
export function isModelReady(): boolean {
  return modelReady && emotionModel !== null
}

/**
 * Cleanup resources
 */
export function cleanupEmotionDetection() {
  if (emotionModel) {
    emotionModel.dispose()
    emotionModel = null
    modelReady = false
  }
  tf.disposeVariables()
  console.log('[EmotionDetect] Cleanup complete')
}
