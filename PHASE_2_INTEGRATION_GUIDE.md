# Phase 2 ML Models Integration Guide

## Overview
This guide explains how to integrate the ML model utilities into your NeuroSync AI project.

## Current State
✅ **Utility Functions Created:**
- `src/utils/faceDetection.ts` - Face & emotion detection
- `src/utils/audioAnalysis.ts` - Voice stress analysis
- `src/utils/keyboardTracking.ts` - Typing pattern analysis
- `src/utils/cognitiveStateCalculator.ts` - State aggregation
- `src/types/index.ts` - TypeScript type definitions

All utilities have mock implementations for Phase 1 testing. Replace with actual ML models in Phase 2.

## Installation Steps for Phase 2

### Step 1: Install Face Detection Models
```bash
npm install @tensorflow/tfjs @mediapipe/face_detection
# OR
npm install @tensorflow/tfjs-models face-api.js
```

### Step 2: Install Audio Analysis
```bash
npm install web-audio-api
# Optional: npm install librosa.js-npm tone.js
```

### Step 3: Verify Keyboard Tracking
Keyboard tracking uses native browser APIs - no installation needed!

## Integration with LiveMonitor Page

### Example: Connect Face Detection
```typescript
// In src/pages/LiveMonitor.tsx
import { initializeFaceDetector, detectFaces } from '@/utils/faceDetection'

const [detector, setDetector] = useState(null)

useEffect(() => {
  if (isMonitoring) {
    // Initialize face detector once
    initializeFaceDetector().then(setDetector)
  }
}, [isMonitoring])

// In your animation loop:
useEffect(() => {
  if (!isMonitoring || !detector) return
  
  const analyzeFrame = async () => {
    const faceMetrics = await detectFaces(videoRef.current, detector)
    setFaceMetrics(faceMetrics) // Update state
    requestAnimationFrame(analyzeFrame)
  }
  
  analyzeFrame()
}, [isMonitoring, detector])
```

### Example: Connect Audio Analysis
```typescript
// In src/pages/LiveMonitor.tsx
import { initializeAudioCapture, analyzeAudio } from '@/utils/audioAnalysis'

const [audioContext, setAudioContext] = useState(null)

useEffect(() => {
  if (isMonitoring) {
    initializeAudioCapture().then(context => {
      setAudioContext(context)
    })
  }
}, [isMonitoring])

// Analyze audio periodically
useEffect(() => {
  if (!audioContext) return
  
  const audioInterval = setInterval(async () => {
    const metrics = await analyzeAudio(audioContext)
    setAudioMetrics(metrics)
  }, 1000) // Every second
  
  return () => clearInterval(audioInterval)
}, [audioContext])
```

### Example: Connect Cognitive State Calculator
```typescript
// In src/pages/LiveMonitor.tsx
import { calculateCognitiveState } from '@/utils/cognitiveStateCalculator'
import type { CognitiveState } from '@/types'

const [cognitiveLiveState, setCognitiveState] = useState<CognitiveState | null>(null)

useEffect(() => {
  const state = calculateCognitiveState(
    faceMetrics,
    audioMetrics,
    keyboardMetrics
  )
  setCognitiveState(state)
}, [faceMetrics, audioMetrics, keyboardMetrics])
```

## What Each Utility Does

### faceDetection.ts
- **initializeFaceDetector()** - Loads face detection model
- **detectFaces()** - Detects face in video, returns confidence & landmarks
- **calculateEyeMetrics()** - Extracts eye data from landmarks
- **trackBlinkRate()** - Monitors eye blink patterns

**When to use:** Real-time face analysis for emotion & attention

### audioAnalysis.ts
- **initializeAudioCapture()** - Gets microphone access
- **analyzeAudio()** - Processes audio stream
- **detectVoiceStress()** - Returns stress level (0-100)
- **detectVoiceTone()** - Returns tone classification

**When to use:** Voice-based stress detection every 1-2 seconds

### keyboardTracking.ts
- **startKeyboardTracking()** - Begins monitoring keystrokes
- **stopKeyboardTracking()** - Stops monitoring
- **getKeyboardMetrics()** - Returns typing speed, accuracy, pauses
- **calculateTypingPattern()** - Returns focus & distraction scores

**When to use:** Continuous background monitoring (always on)

### cognitiveStateCalculator.ts
- **calculateCognitiveState()** - Combines all sensor inputs
- **predictFutureCognitiveState()** - Projects state ahead 15 minutes
- **shouldTriggerIntervention()** - Determines if user needs help

**When to use:** Every 2-5 seconds to update dashboard

## Expected Output Format

All metrics follow this pattern:
```typescript
{
  detected: boolean,      // Is sensor active?
  confidence: number,     // 0-100, how sure are we?
  value: number,          // The actual metric (varies)
  timestamp: number,      // When measured
}
```

## Performance Tips

1. **Don't run face detection every frame** - 30 FPS is enough
2. **Sample audio every 1-2 seconds** - Real-time not needed
3. **Use lazy loading** for ML models - Load only when monitoring starts
4. **Offload to Web Workers** - CPU-heavy tasks
5. **Cache model layers** - Reuse between predictions

## Testing Without ML Models

The utilities already have fallback/mock implementations:
```typescript
// This works without ML models installed!
const metrics = await detectFaces(videoRef, null)
// Returns mock data for UI testing
```

## Common Issues & Solutions

### Issue: Model loading fails
**Solution:** Ensure TensorFlow.js is loaded before using models
```typescript
import * as tf from '@tensorflow/tfjs'
// Models require tf to be available
```

### Issue: Audio feedback loop
**Solution:** Disable speaker output when capturing audio
```typescript
const stream = await navigator.mediaDevices.getUserMedia({
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
  }
})
```

### Issue: Privacy warnings
**Solution:** Request permissions explicitly
```typescript
// Users must grant camera/microphone access
// This is handled by getUserMedia() dialog
```

## Next Steps (Phase 3)

1. **Backend Integration**: Connect to ML processing API
2. **Model Training**: Use collected data to train models
3. **Real-time Processing**: Stream sensor data to backend
4. **Prediction API**: Get cognitive state predictions
5. **Alert System**: Trigger interventions based on predictions

## File Structure After Integration

```
src/
├── utils/
│   ├── faceDetection.ts         ✅ Created
│   ├── audioAnalysis.ts         ✅ Created
│   ├── keyboardTracking.ts      ✅ Created
│   ├── cognitiveStateCalculator.ts ✅ Created
│   └── api.ts                   ⏳ TODO (Phase 3)
├── types/
│   └── index.ts                 ✅ Created
├── hooks/
│   ├── useFaceDetection.ts      ⏳ TODO
│   ├── useAudioAnalysis.ts      ⏳ TODO
│   └── useCognitiveState.ts     ⏳ TODO
└── pages/
    └── LiveMonitor.tsx          ✅ Update with models
```

## Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                  Live Monitor Page                   │
├─────────────────────────────────────────────────────┤
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │  Sensor Inputs                                │   │
│  ├──────────────────────────────────────────────┤   │
│  │  • Webcam → Face Detection                   │   │
│  │  • Microphone → Audio Analysis               │   │
│  │  • Keyboard → Keystroke Tracking             │   │
│  └──────────────────────────────────────────────┘   │
│                       ↓                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  Utilities (src/utils/*.ts)                  │   │
│  ├──────────────────────────────────────────────┤   │
│  │  • faceDetection.ts                          │   │
│  │  • audioAnalysis.ts                          │   │
│  │  • keyboardTracking.ts                       │   │
│  └──────────────────────────────────────────────┘   │
│                       ↓                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  Cognitive State Calculator                  │   │
│  │  (cognitiveStateCalculator.ts)              │   │
│  └──────────────────────────────────────────────┘   │
│                       ↓                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  Dashboard State (React)                     │   │
│  ├──────────────────────────────────────────────┤   │
│  │  • Focus Score                               │   │
│  │  • Stress Level                              │   │
│  │  • Fatigue Level                             │   │
│  │  • Energy Level                              │   │
│  └──────────────────────────────────────────────┘   │
│                       ↓                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  Real-time Charts & Alerts                   │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
└─────────────────────────────────────────────────────┘
```

## Summary

✅ **Phase 2 Foundation Complete**
- ML utilities created with mock implementations
- Ready for real model integration
- TypeScript types defined
- Architecture documented

🚀 **Ready to proceed with:**
1. Installing actual ML models
2. Integrating with LiveMonitor page
3. Testing real sensor data
4. Optimization and performance tuning

---

For questions or issues, refer to the PHASE_2_ROADMAP.md for more details.
