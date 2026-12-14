/**
 * NeuroSync AI Type Definitions
 */

// Cognitive States
export type CognitiveStateType = 'focused' | 'stressed' | 'fatigued' | 'calm' | 'confused'
export type EmotionType = 'happy' | 'sad' | 'angry' | 'surprised' | 'neutral' | 'disgusted'
export type VoiceToneType = 'calm' | 'neutral' | 'stressed' | 'excited'

// User Data
export interface User {
  id: string
  name: string
  email: string
  createdAt: Date
  preferences: UserPreferences
}

export interface UserPreferences {
  enableNotifications: boolean
  soundEnabled: boolean
  darkMode: boolean
  autoFocusMode: boolean
  breakReminders: boolean
  dataCollection: boolean
  emailReports: boolean
}

// Session Data
export interface CognitiveSession {
  id: string
  userId: string
  startTime: Date
  endTime?: Date
  states: CognitiveStateSnapshot[]
  interventionsTaken: Intervention[]
  notes?: string
}

export interface CognitiveStateSnapshot {
  timestamp: number
  focusScore: number
  stressLevel: number
  fatigueLevel: number
  energyLevel: number
  overallScore: number
  activeSensors: string[]
  dataQuality: number
}

// Alerts
export type AlertType = 'warning' | 'alert' | 'success' | 'info'

export interface Alert {
  id: string
  userId: string
  type: AlertType
  title: string
  message: string
  timestamp: Date
  dismissed: boolean
  durationSeconds?: number
}

// Interventions
export type InterventionType =
  | 'break'
  | 'meditation'
  | 'music'
  | 'hydration'
  | 'walk'
  | 'breathing'
  | 'adjustment'

export interface Intervention {
  id: string
  type: InterventionType
  title: string
  description: string
  duration: number // seconds
  suggestedTime: Date
  completedTime?: Date
  effectiveness: number // 0-100
}

// Analytics
export interface DailyStats {
  date: Date
  averageFocus: number
  averageStress: number
  averageFatigue: number
  peakFocusTime: string // "2:00 PM"
  totalProductiveTime: number // minutes
  interventionsTriggered: number
  interventionsCompleted: number
}

export interface WeeklyTrend {
  week: string
  averageScore: number
  focusImprovement: number // percentage change
  stressReduction: number // percentage change
  fatigueImprovement: number // percentage change
}

// Models & Predictions
export interface PredictionResult {
  predictedState: CognitiveStateType
  confidence: number // 0-100
  predictedTime: number // minutes from now
  recommendation: string
}

export interface ModelMetrics {
  accuracy: number // 0-100
  precision: number // 0-100
  recall: number // 0-100
  f1Score: number // 0-100
}

// Sensor Data
export interface SensorReading {
  timestamp: number
  sensorType: 'face' | 'audio' | 'keyboard'
  confidence: number
  rawData?: any
  processedMetrics: any
}

// System Status
export interface SystemStatus {
  faceDetectorActive: boolean
  audioCapturerActive: boolean
  keyboardTrackerActive: boolean
  apiConnected: boolean
  lastSyncTime?: Date
  modelVersion: string
}

// API Responses
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  timestamp: Date
}

export interface CognitiveAnalysisResponse {
  currentState: CognitiveStateSnapshot
  prediction: PredictionResult
  alert?: Alert
  recommendation?: string
}

// Configuration
export interface AppConfig {
  apiUrl: string
  modelVersion: string
  enableOfflineMode: boolean
  dataRetentionDays: number
  syncInterval: number // milliseconds
  predictionHorizon: number // minutes
}

export default {
  // Type exports for use in other files
}
