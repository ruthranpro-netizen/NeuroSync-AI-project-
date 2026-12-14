# 🚀 Phase 2 - Real-Time Data Capture Quick Start

## Overview
Phase 2 focuses on capturing real-time data from webcam, microphone, and keyboard to feed into ML models (Phase 3).

---

## 📋 Phase 2 Tasks Checklist

### Task 1: Webcam & Face Detection Setup
- [ ] Install TensorFlow.js dependencies
- [ ] Set up face detection model
- [ ] Create camera stream handler
- [ ] Add face detection overlays
- [ ] Handle camera permissions

### Task 2: Eye Tracking Implementation
- [ ] Implement eye detection
- [ ] Calculate blink rate
- [ ] Track gaze direction
- [ ] Display eye metrics

### Task 3: Microphone Input Processing
- [ ] Set up Web Audio API
- [ ] Capture audio stream
- [ ] Analyze voice tone
- [ ] Detect pauses/silence

### Task 4: Keyboard Activity Tracking
- [ ] Implement keystroke listener
- [ ] Calculate typing speed
- [ ] Detect typing errors
- [ ] Track activity patterns

### Task 5: Real-Time Visual Feedback
- [ ] Update overlays in real-time
- [ ] Animate metrics
- [ ] Smooth transitions
- [ ] Performance optimization

---

## 🛠️ Dependencies to Add

```bash
npm install @tensorflow/tfjs @tensorflow/tfjs-coco-ssd face-api.js
npm install librosa.js-npm  # For audio analysis (optional)
```

### Alternative Face Detection Libraries:
- **face-api.js**: Full-featured, built on TensorFlow.js
- **@tensorflow/tfjs-coco-ssd**: Lightweight, fast
- **face-detection**: Experimental Google API

---

## 📝 Implementation Outline

### 1. Update LiveMonitor Page

```typescript
// src/pages/LiveMonitor.tsx - Pseudocode structure

import * as tf from '@tensorflow/tfjs';
import * as faceDetection from '@tensorflow-models/face-detection';

export default function LiveMonitor() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (isMonitoring) {
      // 1. Load face detection model
      const detector = await faceDetection.createDetector(...);
      
      // 2. Set up camera stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true 
      });
      videoRef.current.srcObject = stream;
      
      // 3. Real-time detection loop
      const analyzeFrame = async () => {
        const predictions = await detector.estimateFaces(videoRef.current);
        drawOverlay(predictions);
        updateMetrics(predictions);
        requestAnimationFrame(analyzeFrame);
      };
      
      analyzeFrame();
    }
  }, [isMonitoring]);
  
  return (...)
}
```

### 2. Create Utility Functions

**`src/utils/faceDetection.ts`**
```typescript
export async function initializeFaceDetector() {
  // Load model
  // Return detector instance
}

export async function detectFaces(video: HTMLVideoElement, detector) {
  // Get predictions
  // Return face data with confidence
}

export function extractFaceMetrics(predictions) {
  // Extract: expression, gaze, eye state
  // Return metrics object
}
```

**`src/utils/audioAnalysis.ts`**
```typescript
export async function initializeAudioCapture() {
  // Get microphone stream
  // Return audio context
}

export function analyzeAudio(audioBuffer) {
  // FFT analysis
  // Tone detection
  // Return voice metrics
}
```

**`src/utils/keyboardTracking.ts`**
```typescript
export function startKeyboardTracking() {
  // Listen to keystroke events
  // Calculate WPM
  // Track errors
}

export function getTypingMetrics() {
  // Return speed, accuracy, patterns
}
```

### 3. Create Overlay Canvas Component

**`src/components/FaceDetectionOverlay.tsx`**
```typescript
export function FaceDetectionOverlay({ 
  videoElement, 
  predictions 
}) {
  // Draw face box
  // Draw landmarks
  // Draw eyes and mouth
  // Animate overlays
}
```

---

## 🎯 What Gets Connected

After Phase 2, these flows happen:

```
Webcam → Face Detection → Extract Features → Store Metrics
   ↓          ↓                 ↓
Video    Landmarks          Expression
Stream   Face Box           Eye Movement
         Confidence         Face Direction

Microphone → Audio Analysis → Extract Features → Store Metrics
   ↓           ↓                  ↓
Sound      Frequency         Voice Tone
Waves      Amplitude         Stress Level
           Silence           Energy

Keyboard → Activity Tracking → Extract Features → Store Metrics
   ↓          ↓                  ↓
Keys      WPM             Typing Speed
Press     Errors          Accuracy
Rate      Patterns        Focus Level
```

All these metrics flow to **Phase 3 Backend API** for ML processing.

---

## 📊 Expected Output After Phase 2

The LiveMonitor page should display:

```
Real-time Metrics (Updated every frame):
├── Face Detection
│   ├── Face Box with confidence score
│   ├── Facial Landmarks (eyes, nose, mouth)
│   └── Face Direction (frontal, side, down)
├── Eye Metrics
│   ├── Blink Rate (blinks/minute)
│   ├── Eye Openness (%)
│   ├── Gaze Direction (degrees)
│   └── Fixation Duration (seconds)
├── Face Expression
│   ├── Emotion (happy, sad, neutral, etc.)
│   ├── Confidence (%)
│   └── Animated emoji feedback
├── Voice Analysis
│   ├── Voice Detected (Yes/No)
│   ├── Volume Level (dB)
│   ├── Pitch (Hz)
│   └── Speech Rate (WPM)
└── Keyboard Activity
    ├── Typing Speed (WPM)
    ├── Error Rate (%)
    ├── Keys Pressed (per minute)
    └── Activity Level (%)
```

---

## 🚀 Step-by-Step Roadmap

### Week 1: Face Detection
1. Set up TensorFlow.js environment
2. Load face detection model
3. Capture camera feed
4. Draw face detection box
5. Test with different lighting

### Week 2: Eye & Expression
1. Extract eye landmarks
2. Calculate blink rate
3. Detect facial expressions
4. Add emotion labels
5. Display confidence scores

### Week 3: Audio & Keyboard
1. Set up microphone input
2. Implement audio analysis
3. Add keyboard event listener
4. Calculate typing metrics
5. Combine all metrics

### Week 4: Integration & Polish
1. Optimize performance
2. Add error handling
3. Handle edge cases
4. Polish UI/animations
5. Prepare for Phase 3

---

## 💡 Tips & Considerations

### Performance Optimization:
- Use `requestAnimationFrame` for smooth updates
- Process frames at ~30fps (not every frame)
- Offload heavy processing to Web Workers
- Cache model predictions
- Use GPU acceleration (TensorFlow.js)

### Privacy & Permissions:
- Request camera/microphone permissions explicitly
- Add visual indicators when recording
- Allow users to stop monitoring anytime
- Store only processed data (no video)
- Add privacy notices

### Error Handling:
- Check browser support for APIs
- Handle camera permission denial
- Gracefully degrade if model fails
- Show user-friendly error messages
- Log errors for debugging

### Browser Compatibility:
- Chrome/Edge: Full support
- Firefox: Mostly supported
- Safari: Limited (iOS requires HTTPS)
- Mobile: Usually requires HTTPS

### Testing:
- Test with different lighting conditions
- Test with glasses/sunglasses
- Test with different face angles
- Test with various microphone types
- Test on different browsers

---

## 📚 Learning Resources

### TensorFlow.js Face Detection
- [TensorFlow.js Face Detection](https://github.com/tensorflow/tfjs-models/tree/master/face-detection)
- [face-api.js Documentation](https://github.com/vladmandic/face-api)

### Web Audio API
- [Web Audio API Guide](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [Audio Analysis Tutorial](https://www.html5rocks.com/en/tutorials/webaudio/intro/)

### WebRTC
- [WebRTC Samples](https://github.com/webrtc/samples)
- [MDN WebRTC Guide](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)

---

## ✅ Phase 2 Completion Criteria

- ✅ Real-time face detection with overlay
- ✅ Eye tracking with blink rate calculation
- ✅ Microphone input with voice analysis
- ✅ Keyboard activity tracking
- ✅ All metrics displayed on LiveMonitor page
- ✅ Smooth 30+ FPS performance
- ✅ Proper error handling
- ✅ No TypeScript errors
- ✅ Responsive on mobile
- ✅ Ready for backend integration

---

## 🎯 Next After Phase 2

Once Phase 2 is complete:
1. Send captured metrics to Phase 3 backend API
2. Receive cognitive state predictions
3. Update dashboard with real data
4. Implement alert system based on predictions
5. Save metrics to database

---

## 📞 Troubleshooting

**Camera not working?**
- Check browser permissions
- Try in incognito mode
- Clear browser cache
- Use HTTPS (required for some browsers)

**Face detection not detecting?**
- Improve lighting conditions
- Face too far or too close?
- Different face angle?
- Update model version

**Audio not working?**
- Check microphone permissions
- Test microphone in browser settings
- Check volume levels
- Try different audio API library

---

**Ready to build Phase 2? Let's go! 🚀**

Start with: `npm install @tensorflow/tfjs face-api.js`

Then update `src/pages/LiveMonitor.tsx` with face detection code.
