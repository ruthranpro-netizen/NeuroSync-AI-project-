/**
 * Dataset Collector - Collect facial expressions for training ML models
 * Captures your expressions labeled with emotions for dataset building
 */

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Camera, Pause, Play, DownloadCloud, Loader, Activity } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { initializeFaceDetector, detectFaces, cleanupFaceDetector } from '../utils/faceDetection'

interface CapturedFrame {
  imageData: string // Base64
  emotion: string
  detectedEmotion: string
  expressionScores: Record<string, number>
  timestamp: number
  landmarks?: any[]
}

interface ExpressionDataPoint {
  time: number
  timestamp: string
  happy: number
  sad: number
  surprised: number
  angry: number
  neutral: number
}

export default function DatasetCollector() {
  const [isCollecting, setIsCollecting] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState<string>('neutral')
  const [capturedFrames, setCapturedFrames] = useState<CapturedFrame[]>([])
  const [totalFrames, setTotalFrames] = useState(0)
  const [detectorReady, setDetectorReady] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [stats, setStats] = useState({ neutral: 0, happy: 0, sad: 0, angry: 0, surprised: 0 })
  const [detectedExpression, setDetectedExpression] = useState('neutral')
  const [expressionScores, setExpressionScores] = useState<Record<string, number>>({ happy: 0, sad: 0, surprised: 0, angry: 0, neutral: 0 })
  const [expressionHistory, setExpressionHistory] = useState<ExpressionDataPoint[]>([])

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const detectorRef = useRef<any>(null)
  const animationFrameRef = useRef<NodeJS.Timeout | number | null>(null)
  const frameCounterRef = useRef(0)

  const emotions = ['neutral', 'happy', 'sad', 'angry', 'surprised']

  // Initialize face detector
  useEffect(() => {
    const init = async () => {
      try {
        const detector = await initializeFaceDetector()
        detectorRef.current = detector
        setDetectorReady(true)
      } catch (error) {
        console.error('Failed to initialize detector:', error)
        setDetectorReady(true)
      }
    }
    init()

    return () => {
      cleanupFaceDetector()
    }
  }, [])

  // Start/stop camera
  useEffect(() => {
    if (!isCollecting || !detectorReady) return

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 } },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            console.log('[DatasetCollector] Camera active, starting capture...')
            captureFrame()
          }
        }
      } catch (err) {
        console.error('Camera access denied:', err)
        setIsCollecting(false)
      }
    }

    startCamera()

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      }
      if (animationFrameRef.current) {
        clearTimeout(animationFrameRef.current as NodeJS.Timeout)
      }
    }
  }, [isCollecting, detectorReady])

  // Capture frames at regular intervals
  const captureFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !isCollecting) return

    try {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Draw video frame
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
      
      // Get image data
      const imageData = canvas.toDataURL('image/jpeg', 0.8)

      // Detect face and get expression scores
      const metrics = await detectFaces(videoRef.current)

      if (metrics.detected) {
        // Update live expression scores display
        setDetectedExpression(metrics.expression)
        setExpressionScores(metrics.expressionScores)

        // Find the highest scoring expression
        const scores = metrics.expressionScores
        let detectEdEmotion = 'neutral'
        let maxScore = scores.neutral
        Object.entries(scores).forEach(([exp, score]) => {
          if (score > maxScore) {
            detectEdEmotion = exp
            maxScore = score
          }
        })

        // Record frame with both manual selection and detected expression
        const newFrame: CapturedFrame = {
          imageData,
          emotion: currentEmotion, // Manual selection for labeling
          detectedEmotion: detectEdEmotion, // Auto-detected expression
          expressionScores: metrics.expressionScores, // All expression scores
          timestamp: Date.now(),
          landmarks: metrics.faceLandmarks,
        }

        setCapturedFrames((prev) => [...prev, newFrame])
        setTotalFrames((prev) => prev + 1)
        
        // Count both manual and detected
        setStats((prev) => ({
          ...prev,
          [currentEmotion]: (prev[currentEmotion as keyof typeof prev] || 0) + 1,
        }))

        // Record expression history every 5 frames for graphing
        frameCounterRef.current++
        if (frameCounterRef.current % 5 === 0) {
          const now = new Date()
          const timestamp = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
          const historyPoint: ExpressionDataPoint = {
            time: expressionHistory.length,
            timestamp,
            happy: metrics.expressionScores.happy,
            sad: metrics.expressionScores.sad,
            surprised: metrics.expressionScores.surprised,
            angry: metrics.expressionScores.angry,
            neutral: metrics.expressionScores.neutral,
          }
          setExpressionHistory((prev) => [...prev.slice(-59), historyPoint]) // Keep last 60 points
        }
      }
    } catch (error) {
      console.error('Capture error:', error)
    }

    // Capture every 50ms for live detection
    animationFrameRef.current = setTimeout(() => {
      captureFrame()
    }, 50)
  }

  // Export dataset as JSON
  const exportDataset = async () => {
    if (capturedFrames.length === 0) {
      alert('No frames captured yet')
      return
    }

    setIsExporting(true)

    try {
      // Create dataset object
      const dataset = {
        metadata: {
          totalFrames: capturedFrames.length,
          collectionDate: new Date().toISOString(),
          manualLabels: stats,
          version: '1.0',
        },
        data: capturedFrames.map((frame) => ({
          imageBase64: frame.imageData,
          manualEmotion: frame.emotion,
          detectedEmotion: frame.detectedEmotion,
          expressionScores: frame.expressionScores,
          timestamp: frame.timestamp,
        })),
      }

      // Save as JSON file
      const json = JSON.stringify(dataset)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `facial_dataset_${Date.now()}.json`
      a.click()
      URL.revokeObjectURL(url)

      alert(`✅ Exported ${capturedFrames.length} frames!`)
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export dataset')
    } finally {
      setIsExporting(false)
    }
  }

  // Clear dataset
  const clearDataset = () => {
    if (window.confirm('Clear all captured frames?')) {
      setCapturedFrames([])
      setTotalFrames(0)
      setStats({ neutral: 0, happy: 0, sad: 0, angry: 0, surprised: 0 })
      setExpressionHistory([])
      setDetectedExpression('neutral')
      setExpressionScores({ happy: 0, sad: 0, surprised: 0, angry: 0, neutral: 0 })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 flex items-center gap-3">
          <Camera className="w-8 h-8 text-blue-400" />
          Facial Expression Dataset Collector
        </h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Camera Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 space-y-4"
          >
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 p-4">
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-96 bg-black rounded-lg object-cover"
                />
                <canvas ref={canvasRef} className="hidden" width={640} height={480} />

                {/* Overlay Status */}
                <div className="absolute top-4 left-4 bg-black/60 px-4 py-2 rounded-lg">
                  <p className="text-sm font-semibold">
                    {isCollecting ? (
                      <span className="text-green-400 flex items-center gap-2 flex-col">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                          Recording
                        </span>
                        <span className="text-xs text-slate-300 mt-1">Label: {currentEmotion.toUpperCase()}</span>
                      </span>
                    ) : (
                      <span className="text-slate-300">Ready to collect</span>
                    )}
                  </p>
                </div>

                {/* Detected Expression Overlay */}
                {isCollecting && (
                  <div className="absolute bottom-4 left-4 bg-purple-900/80 px-4 py-2 rounded-lg">
                    <p className="text-xs text-slate-300">Detected:</p>
                    <p className="text-sm font-bold text-purple-300 capitalize">{detectedExpression}</p>
                  </div>
                )}

                {/* Frame Counter */}
                <div className="absolute top-4 right-4 bg-black/60 px-4 py-2 rounded-lg">
                  <p className="text-sm font-semibold text-blue-400">{totalFrames} frames</p>
                </div>
              </div>

              {/* Emotion Selector */}
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-300 font-semibold">Select Expression & Record:</p>
                <div className="grid grid-cols-5 gap-2">
                  {emotions.map((emotion) => (
                    <button
                      key={emotion}
                      onClick={() => setCurrentEmotion(emotion)}
                      className={`py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                        currentEmotion === emotion
                          ? 'bg-blue-500 shadow-lg shadow-blue-500/50'
                          : 'bg-slate-700 hover:bg-slate-600'
                      }`}
                    >
                      {emotion}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Expression Detection */}
              {isCollecting && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6 space-y-4 p-4 bg-slate-900/50 rounded-lg border border-purple-700/50"
                >
                  <h3 className="font-bold text-purple-300 flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Live Expression Detection
                  </h3>

                  {/* Current Detected Expression */}
                  <div className="text-center py-3 bg-slate-800 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Detected Expression</p>
                    <p className="text-2xl font-bold text-purple-400 capitalize">{detectedExpression}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {(Math.max(...Object.values(expressionScores)) * 100).toFixed(0)}% confidence
                    </p>
                  </div>

                  {/* Expression Scores Bars */}
                  <div className="space-y-2">
                    {emotions.map((emotion) => (
                      <div key={emotion} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="capitalize text-slate-300">{emotion}</span>
                          <span className="font-bold text-slate-200">{(expressionScores[emotion as keyof typeof expressionScores] * 100).toFixed(0)}%</span>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <motion.div
                            animate={{ width: `${(expressionScores[emotion as keyof typeof expressionScores] * 100)}%` }}
                            transition={{ duration: 0.3 }}
                            className={`h-full rounded-full ${
                              emotion === 'happy' ? 'bg-yellow-500' :
                              emotion === 'sad' ? 'bg-blue-500' :
                              emotion === 'surprised' ? 'bg-red-500' :
                              emotion === 'angry' ? 'bg-orange-500' :
                              'bg-purple-500'
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Expression Trends Chart */}
                  {expressionHistory.length > 0 && (
                    <div className="bg-slate-800 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-2">Expression Trends</p>
                      <ResponsiveContainer width="100%" height={150}>
                        <LineChart data={expressionHistory}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                          <XAxis dataKey="timestamp" style={{ fontSize: '10px' }} tick={{ fill: '#94a3b8' }} />
                          <YAxis style={{ fontSize: '10px' }} tick={{ fill: '#94a3b8' }} domain={[0, 1]} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#1e293b',
                              border: '1px solid #475569',
                              borderRadius: '4px',
                              fontSize: '12px',
                            }}
                            formatter={(value: number) => (value * 100).toFixed(0) + '%'}
                          />
                          <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '10px' }} />
                          <Line type="monotone" dataKey="happy" stroke="#fbbf24" dot={false} strokeWidth={1.5} />
                          <Line type="monotone" dataKey="sad" stroke="#60a5fa" dot={false} strokeWidth={1.5} />
                          <Line type="monotone" dataKey="surprised" stroke="#f87171" dot={false} strokeWidth={1.5} />
                          <Line type="monotone" dataKey="angry" stroke="#fb923c" dot={false} strokeWidth={1.5} />
                          <Line type="monotone" dataKey="neutral" stroke="#a78bfa" dot={false} strokeWidth={1.5} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Controls */}
              <div className="mt-4 flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsCollecting(!isCollecting)}
                  className={`flex-1 py-3 px-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                    isCollecting
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-green-500 hover:bg-green-600'
                  }`}
                >
                  {isCollecting ? (
                    <>
                      <Pause className="w-5 h-5" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Start Recording
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={clearDataset}
                  disabled={totalFrames === 0}
                  className="py-3 px-4 rounded-lg font-bold bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
                >
                  Clear
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={exportDataset}
                  disabled={totalFrames === 0 || isExporting}
                  className="py-3 px-4 rounded-lg font-bold bg-purple-500 hover:bg-purple-600 flex items-center gap-2 disabled:opacity-50"
                >
                  {isExporting ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <DownloadCloud className="w-5 h-5" />
                      Export Dataset
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-slate-800 rounded-lg border border-slate-700 p-4">
              <h3 className="font-semibold mb-2 text-blue-400">📝 Instructions:</h3>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>✓ Click "Start Recording" to begin live detection</li>
                <li>✓ Select an emotion label (manual classification)</li>
                <li>✓ Make that expression while the camera detects it live</li>
                <li>✓ Watch the "Live Expression Detection" panel update in real-time</li>
                <li>✓ Switch emotions and repeat for diverse data</li>
                <li>✓ Detected expression scores are saved with each frame</li>
                <li>✓ Click "Export Dataset" to save complete dataset with all scores</li>
                <li>✓ Collect 200+ frames per emotion for best results</li>
              </ul>
            </div>
          </motion.div>

          {/* Stats & Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Collection Stats */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
              <h3 className="font-bold text-lg mb-4 text-blue-400">Collection Stats</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Total Frames:</span>
                  <span className="font-bold text-green-400">{totalFrames}</span>
                </div>
                <div className="h-px bg-slate-700" />
                <p className="text-xs text-slate-400 font-semibold mt-2">Manual Labels:</p>
                {emotions.map((emotion) => (
                  <div key={emotion} className="flex justify-between items-center">
                    <span className="text-slate-300 capitalize text-sm">{emotion}:</span>
                    <span className="font-bold text-blue-400">
                      {stats[emotion as keyof typeof stats]}
                    </span>
                  </div>
                ))}
              </div>

              {/* Live Detection Stats */}
              <div className="mt-4 pt-4 border-t border-slate-700">
                <h4 className="text-xs text-slate-400 font-semibold mb-2">Current Detection:</h4>
                <div className="bg-slate-900/50 rounded p-2">
                  <p className="text-xs text-slate-300">
                    <span className="text-purple-400 font-bold">{detectedExpression.toUpperCase()}</span>
                    <span className="text-slate-400 ml-1">
                      - {(Math.max(...Object.values(expressionScores)) * 100).toFixed(0)}% confidence
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
              <h3 className="font-bold text-lg mb-3 text-purple-400">💡 Collection Tips</h3>
              <ul className="text-xs text-slate-300 space-y-2">
                <li>📸 <strong>Lighting:</strong> Ensure good face lighting for best detection</li>
                <li>📐 <strong>Angles:</strong> Vary head angles (left, right, up, down)</li>
                <li>⚡ <strong>Intensity:</strong> Show varied intensity of each emotion</li>
                <li>😊 <strong>Natural:</strong> Make genuine expressions, not exaggerated</li>
                <li>✨ <strong>Quantity:</strong> 50+ frames per emotion, ideally 1000+ total</li>
                <li>🔄 <strong>Diversity:</strong> Use different lighting conditions & backgrounds</li>
              </ul>
            </div>

            {/* Usage Guide */}
            <div className="bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded-xl border border-blue-700/50 p-4">
              <h3 className="font-bold text-lg mb-3 text-blue-300">🚀 Next Steps</h3>
              <ol className="text-xs text-slate-300 space-y-2">
                <li><strong>1.</strong> Collect frames here</li>
                <li><strong>2.</strong> Export as JSON</li>
                <li><strong>3.</strong> Upload to train_emotion_model.py</li>
                <li><strong>4.</strong> Model trains with your data</li>
                <li><strong>5.</strong> Deploy for real-time accuracy</li>
              </ol>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
