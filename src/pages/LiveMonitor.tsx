import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Activity, Eye, Camera, Play, Square, AlertCircle, CheckCircle2, TrendingUp, FileImage, FileText } from 'lucide-react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { initializeFaceDetector, detectFaces, FaceMetrics } from '../utils/faceDetection'
import { calculateCognitiveState } from '../utils/cognitiveStateCalculator'

interface MetricsHistoryPoint {
  time: number
  timestamp: string
  focusScore: number
  stressLevel: number
  fatigueLevel: number
  energyLevel: number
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

export default function LiveMonitor() {
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [focusScore, setFocusScore] = useState(0)
  const [stressLevel, setStressLevel] = useState(0)
  const [fatigueLevel, setFatigueLevel] = useState(0)
  const [energyLevel, setEnergyLevel] = useState(0)
  const [faceMetrics, setFaceMetrics] = useState<FaceMetrics | null>(null)
  const [detectorReady, setDetectorReady] = useState(false)
  const [detectionStatus, setDetectionStatus] = useState('Initializing...')
  const [faceBoxCoords, setFaceBoxCoords] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  const [metricsHistory, setMetricsHistory] = useState<MetricsHistoryPoint[]>([])
  const [expressionHistory, setExpressionHistory] = useState<ExpressionDataPoint[]>([])
  const [currentExpressionScores, setCurrentExpressionScores] = useState<Record<string, number>>({
    happy: 0,
    sad: 0,
    surprised: 0,
    angry: 0,
    neutral: 0,
  })
  const [isManualEditing, setIsManualEditing] = useState(false)
  const [manualInputValue, setManualInputValue] = useState(0)
  const [manualExpressionScores, setManualExpressionScores] = useState<Record<string, number>>({
    happy: 0,
    sad: 0,
    surprised: 0,
    angry: 0,
    neutral: 50,
  })
  const frameCounterRef = useRef(0)

  // Exercise recommendations for each expression
  const exerciseRecommendations: Record<string, { description: string; exercises: string[] }> = {
    neutral: {
      description: 'Neutral: You seem calm and focused. Try these exercises to boost your mood:',
      exercises: [
        '🎵 Listen to upbeat music for 5 minutes',
        '😊 Smile for 30 seconds - it naturally lifts your mood',
        '🚶 Take a 10-minute walk and notice your surroundings',
        '💪 Do 10 jumping jacks or light stretching',
        '🫖 Grab your favorite beverage and take a mindful break',
      ],
    },
    sad: {
      description: 'Sad: Let\'s improve your mood with these uplifting exercises:',
      exercises: [
        '🎵 Play your favorite energetic music',
        '😊 Practice smiling in the mirror for 1 minute',
        '🏃 Do a 15-minute workout or brisk walk',
        '📞 Call or message a friend or family member',
        '🌞 Go outside and get some natural sunlight',
        '✍️ Write down 3 things you are grateful for',
      ],
    },
    angry: {
      description: 'Angry: Calm yourself with these soothing exercises:',
      exercises: [
        '🧘 Practice deep breathing: 4 counts in, 7 counts hold, 8 counts out',
        '💧 Splash cold water on your face',
        '🎵 Listen to calming music (lo-fi or ambient)',
        '🚶 Take a quiet walk away from the stress',
        '📝 Write down your feelings in a journal',
        '✋ Count to 10 slowly before responding',
      ],
    },
    surprised: {
      description: 'Surprised: Adjust your emotions with these grounding exercises:',
      exercises: [
        '🧘 Try box breathing technique (4-4-4-4)',
        '🌍 Ground yourself: 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste',
        '💪 Do some gentle stretching',
        '🫖 Have a warm cup of tea or water',
        '📱 Do something familiar and routine',
      ],
    },
    happy: {
      description: 'Happy: Great mood! Maintain this positive state with:',
      exercises: [
        '🎉 Share your happiness with someone',
        '📸 Take a moment to enjoy the present',
        '🎵 Continue enjoying upbeat music',
        '✍️ Write down what made you happy today',
        '🤝 Help someone else to spread positivity',
      ],
    },
  }

  // Function to get current expression based on input value
  const getCurrentExpression = (): string => {
    if (manualInputValue < 20) return 'neutral'
    if (manualInputValue < 40) return 'sad'
    if (manualInputValue < 60) return 'happy'
    if (manualInputValue < 80) return 'surprised'
    return 'angry'
  }

  const currentMood = faceMetrics?.detected
    ? faceMetrics.expression
    : isManualEditing
    ? getCurrentExpression()
    : 'Unknown'

  const updateExpressionFromInput = (value: number) => {
    const normalizedValue = value / 100 // Convert to 0-1 range
    let expression = 'neutral'
    const scores = {
      happy: 0,
      sad: 0,
      surprised: 0,
      angry: 0,
      neutral: 0,
    }

    if (value < 20) {
      expression = 'neutral'
      scores.neutral = normalizedValue
    } else if (value < 40) {
      expression = 'sad'
      scores.sad = normalizedValue
    } else if (value < 60) {
      expression = 'happy'
      scores.happy = normalizedValue
    } else if (value < 80) {
      expression = 'surprised'
      scores.surprised = normalizedValue
    } else {
      expression = 'angry'
      scores.angry = normalizedValue
    }

    setManualExpressionScores(scores)
    return expression
  }

  const videoRef = useRef<HTMLVideoElement>(null)
  const detectorRef = useRef<any>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Initialize face detector once on component mount
  useEffect(() => {
    const initDetector = async () => {
      try {
        console.log('[LiveMonitor] Starting detector initialization...')
        const detector = await initializeFaceDetector()
        detectorRef.current = detector
        setDetectorReady(true)
        setDetectionStatus(isManualEditing ? 'Manual editing active - detector ready' : 'Detector ready. Click Start Monitoring to begin.')
        console.log('[LiveMonitor] Face detector ready')
      } catch (error) {
        console.error('[LiveMonitor] Failed to initialize detector:', error)
        setDetectionStatus('Detector ready (fallback mode). Click Start Monitoring.')
        detectorRef.current = { estimateFaces: async () => [] }
        setDetectorReady(true)
      }
    }

    initDetector()

    return () => {
      // cleanupFaceDetector() // Removed unused import
    }
  }, [])

  // Update detection status when manual editing changes
  useEffect(() => {
    if (isManualEditing) {
      setDetectionStatus(isMonitoring ? 'Manual editing active - using custom expression scores' : 'Manual editing active - monitoring stopped')
      // Initialize with current input value
      updateExpressionFromInput(manualInputValue)
    } else if (detectorReady) {
      setDetectionStatus(isMonitoring ? 'Camera active, detecting faces...' : 'Detector ready. Click Start Monitoring to begin.')
    }
  }, [isManualEditing, isMonitoring, detectorReady])

  // Update graph history when manual input changes (when not in random auto-generate mode)
  useEffect(() => {
    if (isManualEditing && !isMonitoring) {
      // User is manually adjusting the slider - update graphs in real-time
      const now = new Date()
      const timestamp = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
      
      const scores = {
        happy: manualExpressionScores.happy / 100,
        sad: manualExpressionScores.sad / 100,
        surprised: manualExpressionScores.surprised / 100,
        angry: manualExpressionScores.angry / 100,
        neutral: manualExpressionScores.neutral / 100,
      }
      
      const expressionPoint: ExpressionDataPoint = {
        time: expressionHistory.length,
        timestamp,
        happy: scores.happy,
        sad: scores.sad,
        surprised: scores.surprised,
        angry: scores.angry,
        neutral: scores.neutral,
      }
      setExpressionHistory((prev) => [...prev.slice(-119), expressionPoint])

      const newPoint: MetricsHistoryPoint = {
        time: metricsHistory.length,
        timestamp,
        focusScore: focusScore,
        stressLevel: stressLevel,
        fatigueLevel: fatigueLevel,
        energyLevel: energyLevel,
      }
      setMetricsHistory((prev) => [...prev.slice(-119), newPoint])
    }
  }, [manualInputValue, isManualEditing, isMonitoring])

  // Handle random score generation for manual editing
  useEffect(() => {
    if (isManualEditing && isMonitoring) {
      // In manual edit mode, use the explicit slider value instead of auto-randomizing metrics.
      updateExpressionFromInput(manualInputValue)
    }
  }, [isManualEditing, isMonitoring, manualInputValue])
  useEffect(() => {
    if (!isMonitoring || !detectorReady) return

    const startMonitoring = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            setDetectionStatus('Camera active, detecting faces...')
            runDetectionLoop()
          }
        }
      } catch (err) {
        console.error('Error accessing camera:', err)
        setDetectionStatus('Camera access denied - please check permissions')
      }
    }

    if (isMonitoring) {
      startMonitoring()
    } else {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
        videoRef.current.srcObject = null
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      setDetectionStatus(isManualEditing ? 'Manual editing active - monitoring stopped' : 'Monitoring stopped')
      setFaceMetrics(null)
      setFaceBoxCoords(null)
      frameCounterRef.current = 0
      setCurrentExpressionScores({
        happy: 0,
        sad: 0,
        surprised: 0,
        angry: 0,
        neutral: 0,
      })
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isMonitoring, detectorReady])

  // Real-time face detection loop
  const runDetectionLoop = () => {
    const processFrame = async () => {
      if (!videoRef.current || !detectorRef.current || !isMonitoring) {
        return
      }

      try {
        const metrics = await detectFaces(videoRef.current)

        if (metrics.detected) {
          setFaceMetrics(metrics)
          setFaceBoxCoords(metrics.faceBox)
          const expressionScores = isManualEditing ? {
            happy: manualExpressionScores.happy / 100,
            sad: manualExpressionScores.sad / 100,
            surprised: manualExpressionScores.surprised / 100,
            angry: manualExpressionScores.angry / 100,
            neutral: manualExpressionScores.neutral / 100,
          } : metrics.expressionScores
          setCurrentExpressionScores(expressionScores)
          setDetectionStatus(isManualEditing ? 'Manual editing active - using custom expression scores' : `Expression: ${metrics.expression} | Confidence: ${(metrics.confidence * 100).toFixed(0)}%`)

          const cognitiveState = calculateCognitiveState(
            metrics,
            {
              isActive: true,
              volume: 65,
              pitch: 155,
              speechRate: 0,
              silence: 0,
              voiceTone: 'neutral',
              confidence: 0.5,
            },
            {
              typingSpeed: 0,
              accuracy: 100,
              keysPerMinute: 0,
              errorRate: 0,
              pauseDuration: 0,
              activityLevel: 0,
              isTyping: false,
            }
          )

          setFocusScore(cognitiveState.focusScore)
          setStressLevel(cognitiveState.stressLevel)
          setFatigueLevel(cognitiveState.fatigueLevel)
          setEnergyLevel(cognitiveState.energyLevel)

          // Record metrics every 5 frames (approximately every 250ms at 20fps)
          frameCounterRef.current++
          if (frameCounterRef.current % 5 === 0) {
            const now = new Date()
            const timestamp = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
            const newPoint: MetricsHistoryPoint = {
              time: metricsHistory.length,
              timestamp,
              focusScore: cognitiveState.focusScore,
              stressLevel: cognitiveState.stressLevel,
              fatigueLevel: cognitiveState.fatigueLevel,
              energyLevel: cognitiveState.energyLevel,
            }
            setMetricsHistory((prev) => [...prev.slice(-119), newPoint]) // Keep last 120 data points

            // Record expression scores
            const expressionPoint: ExpressionDataPoint = {
              time: expressionHistory.length,
              timestamp,
              happy: metrics.expressionScores.happy,
              sad: metrics.expressionScores.sad,
              surprised: metrics.expressionScores.surprised,
              angry: metrics.expressionScores.angry,
              neutral: metrics.expressionScores.neutral,
            }
            setExpressionHistory((prev) => [...prev.slice(-119), expressionPoint]) // Keep last 120 data points
          }
        } else {
          setDetectionStatus(isManualEditing ? 'Manual editing active - using custom expression scores' : 'No face detected - position your face in the camera')
          setFaceMetrics(null)
          setFaceBoxCoords(null)
        }
      } catch (error) {
        console.error('Detection error:', error)
      }

      animationFrameRef.current = requestAnimationFrame(processFrame)
    }

    processFrame()
  }

  const metrics = [
    {
      icon: Activity,
      label: 'Focus Score',
      value: focusScore,
      unit: '%',
      color: 'from-blue-500 to-purple-500',
      borderColor: 'border-blue-500',
    },
    {
      icon: Eye,
      label: 'Stress Level',
      value: stressLevel,
      unit: '%',
      color: 'from-red-500 to-pink-500',
      borderColor: 'border-red-500',
    },
    {
      icon: Activity,
      label: 'Fatigue Level',
      value: fatigueLevel,
      unit: '%',
      color: 'from-orange-500 to-yellow-500',
      borderColor: 'border-orange-500',
    },
    {
      icon: Eye,
      label: 'Energy Level',
      value: energyLevel,
      unit: '%',
      color: 'from-green-500 to-emerald-500',
      borderColor: 'border-green-500',
    },
  ]

  const videoWidth = videoRef.current?.videoWidth || 640
  const videoHeight = videoRef.current?.videoHeight || 480
  const expressionGraphRef = useRef<HTMLDivElement>(null)

  const downloadAsJPG = async () => {
    if (expressionGraphRef.current) {
      try {
        const canvas = await html2canvas(expressionGraphRef.current, {
          backgroundColor: '#0f172a',
          scale: 2,
          logging: false,
        })
        const link = document.createElement('a')
        link.href = canvas.toDataURL('image/jpeg', 0.95)
        link.download = `face-expression-${new Date().toISOString().slice(0, 19)}.jpg`
        link.click()
      } catch (err) {
        console.error('Error downloading JPG:', err)
      }
    }
  }

  const downloadAsPDF = async () => {
    if (expressionGraphRef.current) {
      try {
        const canvas = await html2canvas(expressionGraphRef.current, {
          backgroundColor: '#0f172a',
          scale: 2,
          logging: false,
        })
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        })
        const imgWidth = 210
        const pageHeight = 297
        const imgHeight = (canvas.height * imgWidth) / canvas.width
        let heightLeft = imgHeight
        let position = 0

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight
          pdf.addPage()
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
          heightLeft -= pageHeight
        }
        pdf.save(`face-expression-${new Date().toISOString().slice(0, 19)}.pdf`)
      } catch (err) {
        console.error('Error downloading PDF:', err)
      }
    }
  }

  return (
    <div className="p-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Live Monitor</h1>
        <p className="text-slate-600 dark:text-slate-400">Real-time facial expression and cognitive state monitoring</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-1 glass-dark rounded-lg overflow-hidden border border-slate-700"
        >
          <div className="relative bg-black aspect-video flex items-center justify-center">
            {isMonitoring ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />

                {faceBoxCoords && (
                  <svg
                    className="absolute inset-0 w-full h-full"
                    viewBox={`0 0 ${videoWidth} ${videoHeight}`}
                    preserveAspectRatio="none"
                  >
                    <motion.rect
                      animate={{ opacity: [0.6, 0.9, 0.6] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      x={faceBoxCoords.x}
                      y={faceBoxCoords.y}
                      width={faceBoxCoords.width}
                      height={faceBoxCoords.height}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      rx="10"
                    />
                  </svg>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-4">
                <Camera className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                <p className="text-slate-600 dark:text-slate-400 text-sm">Camera will display here</p>
              </div>
            )}
          </div>

          <div className="p-4 space-y-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsMonitoring(!isMonitoring)}
              disabled={!detectorReady}
              className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isMonitoring
                  ? 'bg-red-500/30 text-red-300 hover:bg-red-500/40 border border-red-500/50'
                  : 'bg-blue-500/30 text-blue-300 hover:bg-blue-500/40 border border-blue-500/50'
              }`}
            >
              {isMonitoring ? (
                <>
                  <Square className="w-4 h-4" /> Stop Monitoring
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Start Monitoring
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsManualEditing(!isManualEditing)}
              className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                isManualEditing
                  ? 'bg-purple-500/30 text-purple-300 hover:bg-purple-500/40 border border-purple-500/50'
                  : 'bg-slate-500/30 text-slate-300 hover:bg-slate-500/40 border border-slate-500/50'
              }`}
            >
              Edit Manually
            </motion.button>

            {isManualEditing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 p-4 bg-slate-100 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Manual Expression Input (0-100)</p>
                
                {/* Single Input Field */}
                <div className="space-y-2">
                  <label className="text-xs text-slate-600 dark:text-slate-400">Expression Value (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={manualInputValue}
                    onChange={(e) => {
                      const value = Math.max(0, Math.min(100, parseInt(e.target.value) || 0))
                      setManualInputValue(value)
                      updateExpressionFromInput(value)
                    }}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>0</span>
                    <span className="font-semibold">{manualInputValue}</span>
                    <span>100</span>
                  </div>
                </div>

                {/* Current Expression Output */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Current Output:</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-900 dark:text-slate-100 capitalize">
                      {manualInputValue < 20 ? 'Neutral' : 
                       manualInputValue < 40 ? 'Sad' : 
                       manualInputValue < 60 ? 'Happy' : 
                       manualInputValue < 80 ? 'Surprised' : 'Angry'}
                    </span>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      ({manualInputValue}%)
                    </span>
                  </div>
                </div>

                {/* Relevant Exercise Recommendations */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700/50"
                >
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-3">
                    💡 {exerciseRecommendations[getCurrentExpression()].description}
                  </p>
                  <div className="space-y-2">
                    {exerciseRecommendations[getCurrentExpression()].exercises.map((exercise, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-start gap-2 p-2 bg-white dark:bg-slate-800/50 rounded border-l-2 border-blue-400 dark:border-blue-500"
                      >
                        <span className="text-blue-600 dark:text-blue-400 font-semibold min-w-fit">{"→"}</span>
                        <span className="text-xs text-slate-700 dark:text-slate-300">{exercise}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Random Generation Status */}
                {isMonitoring && isManualEditing && (
                  <motion.div
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="bg-green-50 dark:bg-green-900/30 rounded-lg p-3 border border-green-200 dark:border-green-700/50"
                  >
                    <p className="text-sm font-semibold text-green-700 dark:text-green-300 flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      Manual Mode Active - using manual expression input
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}

            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 p-3 bg-slate-100 dark:bg-slate-900/50 rounded border border-slate-200 dark:border-slate-700">
              <p className="flex items-center gap-2">
                {detectorReady ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <AlertCircle className="w-3 h-3 text-yellow-500" />}
                Face detector: {detectorReady ? 'Ready' : 'Loading...'}
              </p>
              <p className="text-slate-500 dark:text-slate-500 text-xs mt-2 italic">{detectionStatus}</p>
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-2 space-y-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-dark rounded-lg p-6 border border-slate-700"
          >
            <p className="text-sm text-slate-500 dark:text-slate-400">Current Mood</p>
            <p className="text-3xl font-bold capitalize text-slate-900 dark:text-slate-100">{currentMood}</p>
          </motion.div>
          {metrics.map((metric, index) => {
            const Icon = metric.icon
            const percentage = (metric.value / 100) * 100
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (index + 1) * 0.1 }}
                className="glass-dark rounded-lg p-6 border border-slate-700"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 bg-gradient-to-br ${metric.color} rounded-lg`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">{metric.label}</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {Math.round(metric.value)}{metric.unit}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden border border-slate-600">
                  <motion.div
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5 }}
                    className={`h-full bg-gradient-to-r ${metric.color} rounded-full`}
                  />
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {faceMetrics && faceMetrics.detected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-dark rounded-lg p-6 border border-emerald-700/50 bg-emerald-950/20"
        >
          <h3 className="text-lg font-semibold text-emerald-600 dark:text-emerald-300 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Real-Time Facial Analysis
          </h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <p className="text-slate-600 dark:text-slate-400">Expression</p>
              <p className="text-slate-900 dark:text-slate-100 font-semibold capitalize">{faceMetrics.expression}</p>
              <p className="text-xs text-slate-500 dark:text-slate-500">
                {(
                  faceMetrics.expressionScores[faceMetrics.expression as keyof typeof faceMetrics.expressionScores] * 100
                ).toFixed(0)}% confidence
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-slate-600 dark:text-slate-400">Detection Confidence</p>
              <p className="text-slate-900 dark:text-slate-100 font-semibold">{(faceMetrics.confidence * 100).toFixed(0)}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-500">Face clearly visible</p>
            </div>

            <div className="space-y-2">
              <p className="text-slate-600 dark:text-slate-400">Eye Openness</p>
              <p className="text-slate-900 dark:text-slate-100 font-semibold">{(faceMetrics.eyeMetrics.rightEyeOpen * 100).toFixed(0)}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-500">Eyes detected</p>
            </div>
          </div>
        </motion.div>
      )}

      {expressionHistory.length > 0 && (
        <motion.div
          ref={expressionGraphRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-dark rounded-lg p-6 border border-blue-700/50 bg-blue-950/20 space-y-6"
        >
          <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-300 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Facial Expression Analysis & Datasets
          </h3>

          {/* Current Expression Scores Bar Chart */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">Current Expression Scores</p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  {
                    name: 'Expression',
                    happy: Math.round(currentExpressionScores.happy * 100),
                    sad: Math.round(currentExpressionScores.sad * 100),
                    surprised: Math.round(currentExpressionScores.surprised * 100),
                    angry: Math.round(currentExpressionScores.angry * 100),
                    neutral: Math.round(currentExpressionScores.neutral * 100),
                  },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" style={{ fontSize: '12px' }} tick={{ fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    color: '#1e293b',
                  }}
                  formatter={(value) => `${value}%`}
                />
                <Legend wrapperStyle={{ color: '#64748b' }} />
                <Bar dataKey="happy" fill="#fbbf24" name="Happy" />
                <Bar dataKey="sad" fill="#60a5fa" name="Sad" />
                <Bar dataKey="surprised" fill="#f87171" name="Surprised" />
                <Bar dataKey="angry" fill="#ef4444" name="Angry" />
                <Bar dataKey="neutral" fill="#a78bfa" name="Neutral" />
              </BarChart>
            </ResponsiveContainer>
          </div>


          {/* Individual Expression Datasets */}
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Happy Dataset */}
            <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-4 border border-yellow-200 dark:border-yellow-700/50">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500 dark:bg-yellow-400"></div>
                <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-300">Happy</p>
              </div>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{(currentExpressionScores.happy * 100).toFixed(0)}%</p>
              <div className="mt-2 h-1 bg-yellow-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${currentExpressionScores.happy * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-yellow-500 dark:bg-yellow-400"
                />
              </div>
              {expressionHistory.length > 0 && (
                <p className="text-xs text-yellow-600 dark:text-slate-400 mt-2">
                  Avg: {(
                    expressionHistory.reduce((acc, x) => acc + x.happy, 0) / expressionHistory.length * 100
                  ).toFixed(0)}%
                </p>
              )}
            </div>

            {/* Sad Dataset */}
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 border border-blue-200 dark:border-blue-700/50">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400"></div>
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">Sad</p>
              </div>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{(currentExpressionScores.sad * 100).toFixed(0)}%</p>
              <div className="mt-2 h-1 bg-blue-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${currentExpressionScores.sad * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-blue-500 dark:bg-blue-400"
                />
              </div>
              {expressionHistory.length > 0 && (
                <p className="text-xs text-blue-600 dark:text-slate-400 mt-2">
                  Avg: {(
                    expressionHistory.reduce((acc, x) => acc + x.sad, 0) / expressionHistory.length * 100
                  ).toFixed(0)}%
                </p>
              )}
            </div>

            {/* Surprised Dataset */}
            <div className="bg-red-50 dark:bg-red-900/30 rounded-lg p-4 border border-red-200 dark:border-red-700/50">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-red-500 dark:bg-red-400"></div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">Surprised</p>
              </div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{(currentExpressionScores.surprised * 100).toFixed(0)}%</p>
              <div className="mt-2 h-1 bg-red-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${currentExpressionScores.surprised * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-red-500 dark:bg-red-400"
                />
              </div>
              {expressionHistory.length > 0 && (
                <p className="text-xs text-red-600 dark:text-slate-400 mt-2">
                  Avg: {(
                    expressionHistory.reduce((acc, x) => acc + x.surprised, 0) / expressionHistory.length * 100
                  ).toFixed(0)}%
                </p>
              )}
            </div>

            {/* Angry Dataset */}
            <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4 border border-orange-200 dark:border-orange-700/50">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-orange-500 dark:bg-orange-400"></div>
                <p className="text-sm font-semibold text-orange-700 dark:text-orange-300">Angry</p>
              </div>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{(currentExpressionScores.angry * 100).toFixed(0)}%</p>
              <div className="mt-2 h-1 bg-orange-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${currentExpressionScores.angry * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-orange-500 dark:bg-orange-400"
                />
              </div>
              {expressionHistory.length > 0 && (
                <p className="text-xs text-orange-600 dark:text-slate-400 mt-2">
                  Avg: {(
                    expressionHistory.reduce((acc, x) => acc + x.angry, 0) / expressionHistory.length * 100
                  ).toFixed(0)}%
                </p>
              )}
            </div>

            {/* Neutral Dataset */}
            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4 border border-purple-200 dark:border-purple-700/50">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-purple-500 dark:bg-purple-400"></div>
                <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">Neutral</p>
              </div>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{(currentExpressionScores.neutral * 100).toFixed(0)}%</p>
              <div className="mt-2 h-1 bg-purple-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${currentExpressionScores.neutral * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-purple-500 dark:bg-purple-400"
                />
              </div>
              {expressionHistory.length > 0 && (
                <p className="text-xs text-purple-600 dark:text-slate-400 mt-2">
                  Avg: {(
                    expressionHistory.reduce((acc, x) => acc + x.neutral, 0) / expressionHistory.length * 100
                  ).toFixed(0)}%
                </p>
              )}
            </div>
          </div>

          {/* Individual Expression Line Charts */}
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Happy Chart */}
            <div className="bg-slate-900/50 rounded-lg p-3">
              <p className="text-xs text-yellow-400 mb-2 font-semibold">Happy Timeline</p>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={expressionHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} domain={[0, 1]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '4px',
                      fontSize: '11px',
                    }}
                    formatter={(value: number) => (value * 100).toFixed(0) + '%'}
                  />
                  <Line type="monotone" dataKey="happy" stroke="#fbbf24" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Sad Chart */}
            <div className="bg-slate-900/50 rounded-lg p-3">
              <p className="text-xs text-blue-400 mb-2 font-semibold">Sad Timeline</p>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={expressionHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} domain={[0, 1]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '4px',
                      fontSize: '11px',
                    }}
                    formatter={(value: number) => (value * 100).toFixed(0) + '%'}
                  />
                  <Line type="monotone" dataKey="sad" stroke="#60a5fa" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Surprised Chart */}
            <div className="bg-slate-900/50 rounded-lg p-3">
              <p className="text-xs text-red-400 mb-2 font-semibold">Surprised Timeline</p>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={expressionHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} domain={[0, 1]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '4px',
                      fontSize: '11px',
                    }}
                    formatter={(value: number) => (value * 100).toFixed(0) + '%'}
                  />
                  <Line type="monotone" dataKey="surprised" stroke="#f87171" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Angry Chart */}
            <div className="bg-slate-900/50 rounded-lg p-3">
              <p className="text-xs text-orange-400 mb-2 font-semibold">Angry Timeline</p>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={expressionHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} domain={[0, 1]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '4px',
                      fontSize: '11px',
                    }}
                    formatter={(value: number) => (value * 100).toFixed(0) + '%'}
                  />
                  <Line type="monotone" dataKey="angry" stroke="#ef4444" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Neutral Chart */}
            <div className="bg-slate-900/50 rounded-lg p-3">
              <p className="text-xs text-purple-400 mb-2 font-semibold">Neutral Timeline</p>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={expressionHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '9px' }} tick={{ fill: '#94a3b8' }} domain={[0, 1]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '4px',
                      fontSize: '11px',
                    }}
                    formatter={(value: number) => (value * 100).toFixed(0) + '%'}
                  />
                  <Line type="monotone" dataKey="neutral" stroke="#a78bfa" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="flex gap-4 justify-center pt-6 border-t border-blue-200 dark:border-blue-700/50">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={downloadAsJPG}
              title="Download expression graph as JPG"
              className="flex items-center gap-3 px-8 py-4 bg-emerald-100 dark:bg-emerald-500/20 hover:bg-emerald-200 dark:hover:bg-emerald-500/30 border border-emerald-300 dark:border-emerald-500/50 rounded-lg transition-colors"
            >
              <FileImage className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Download JPG</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={downloadAsPDF}
              title="Download expression graph as PDF"
              className="flex items-center gap-3 px-8 py-4 bg-red-100 dark:bg-red-500/20 hover:bg-red-200 dark:hover:bg-red-500/30 border border-red-300 dark:border-red-500/50 rounded-lg transition-colors"
            >
              <FileText className="w-7 h-7 text-red-600 dark:text-red-400" />
              <span className="text-red-700 dark:text-red-300 font-semibold">Download PDF</span>
            </motion.button>
          </div>
        </motion.div>
      )}

      {metricsHistory.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-dark rounded-lg p-6 border border-purple-700/50 bg-purple-950/20 space-y-6"
        >
          <h3 className="text-lg font-semibold text-purple-600 dark:text-purple-300 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Metrics Trends (Last 10 Minutes)
          </h3>


          {/* Individual Metric Charts */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Focus Score */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
              <p className="text-sm text-blue-600 dark:text-blue-400 mb-3 font-semibold">Focus Score</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={metricsHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                  />
                  <Line type="monotone" dataKey="focusScore" stroke="#3b82f6" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Energy Level */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
              <p className="text-sm text-green-600 dark:text-green-400 mb-3 font-semibold">Energy Level</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={metricsHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                  />
                  <Line type="monotone" dataKey="energyLevel" stroke="#10b981" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Stress Level */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
              <p className="text-sm text-red-600 dark:text-red-400 mb-3 font-semibold">Stress Level</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={metricsHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                  />
                  <Line type="monotone" dataKey="stressLevel" stroke="#ef4444" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Fatigue Level */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
              <p className="text-sm text-orange-600 dark:text-orange-400 mb-3 font-semibold">Fatigue Level</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={metricsHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} />
                  <YAxis style={{ fontSize: '11px' }} tick={{ fill: '#94a3b8' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                  />
                  <Line type="monotone" dataKey="fatigueLevel" stroke="#f59e0b" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Statistics Summary */}
          <div className="grid md:grid-cols-4 gap-3">
            {metricsHistory.length > 0 && (
              <>
                <div className="bg-blue-50 dark:bg-slate-800/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Focus</p>
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {Math.round(
                      metricsHistory.reduce((acc, x) => acc + x.focusScore, 0) / metricsHistory.length
                    )}%
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-slate-800/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Energy</p>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    {Math.round(
                      metricsHistory.reduce((acc, x) => acc + x.energyLevel, 0) / metricsHistory.length
                    )}%
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-slate-800/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Stress</p>
                  <p className="text-lg font-bold text-red-600 dark:text-red-400">
                    {Math.round(
                      metricsHistory.reduce((acc, x) => acc + x.stressLevel, 0) / metricsHistory.length
                    )}%
                  </p>
                </div>
                <div className="bg-orange-50 dark:bg-slate-800/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Fatigue</p>
                  <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {Math.round(
                      metricsHistory.reduce((acc, x) => acc + x.fatigueLevel, 0) / metricsHistory.length
                    )}%
                  </p>
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 text-sm text-blue-300">
        <p className="font-semibold mb-2">Real Face Detection Active</p>
        <p>
          Your scores are now calculated from actual facial expressions detected by MediaPipe.
          The scores update in real-time as your facial expression changes. Smile, frown, or show surprise to see the scores change!
        </p>
      </div>
    </div>
  )
}
