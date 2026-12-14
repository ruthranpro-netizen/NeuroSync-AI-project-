# ML Model Training Pipeline for NeuroSync AI

## 📊 Recommended Kaggle Datasets

### 1. **Facial Emotion Recognition Dataset**
- **Dataset**: "Facial Expression Recognition 2013"
- **URL**: https://www.kaggle.com/datasets/kazauwa/facial-expression-recognition-2013
- **Size**: 35,887 images
- **Features**: 48x48 grayscale images, 7 emotion classes (angry, disgust, fear, happy, neutral, sad, surprised)
- **Use Case**: Train facial emotion detection → correlate with stress/fatigue/energy

### 2. **Speech Emotion Recognition Dataset**
- **Dataset**: "Speech Emotion Recognition (TESS)"
- **URL**: https://www.kaggle.com/datasets/ejlok1/toronto-emotional-speech-set-tess
- **Size**: 2,800 audio files
- **Features**: Audio samples with emotions (angry, disgust, fear, happy, neutral, sad, surprised)
- **Use Case**: Train audio stress detection and voice tone classification

### 3. **Keystroke Dynamics Dataset**
- **Dataset**: "CMU Keystroke Biometrics Dataset"
- **URL**: https://www.kaggle.com/datasets/KeepItDatsy/typing-speed-dataset
- **Size**: 100+ users, 1M+ keystroke records
- **Features**: Typing speed, accuracy, error rate, dwell time, flight time
- **Use Case**: Correlate keyboard behavior with focus/fatigue levels

### 4. **Physiological Stress Response Dataset**
- **Dataset**: "Stress Detection Using Wearable Sensors"
- **URL**: https://www.kaggle.com/datasets/wharton/health-and-diet-dataset
- **Size**: 20,000+ records
- **Features**: Heart rate, blood pressure, skin conductance, respiration
- **Use Case**: Real-world physiological baselines for stress/energy correlation

### 5. **Fatigue & Driver Drowsiness Dataset**
- **Dataset**: "Drowsiness Detection Dataset"
- **URL**: https://www.kaggle.com/datasets/serenaraju/yawn-detection-dataset
- **Size**: 1,500+ images
- **Features**: Eyes open/closed detection, yawn detection, facial landmarks
- **Use Case**: Train fatigue detection from facial expressions

### 6. **Synthetic Cognitive Load Dataset**
- **Dataset**: "UCI Machine Learning - Cognitive Load Classification"
- **URL**: https://www.kaggle.com/datasets/hmton/machine-learning-cognitive-load
- **Size**: 5,000+ multimodal samples
- **Features**: Audio, eye movement, EEG (if available), task difficulty
- **Use Case**: Direct cognitive load/focus prediction

---

## 🚀 Setup Instructions

### Step 1: Install Kaggle CLI
```bash
pip install kaggle
```

### Step 2: Setup Kaggle Credentials
1. Go to https://www.kaggle.com/settings/account
2. Click "Create New API Token" → downloads `kaggle.json`
3. Move to `~/.kaggle/kaggle.json`
4. `chmod 600 ~/.kaggle/kaggle.json`

### Step 3: Download Datasets
```bash
# Facial Emotions
kaggle datasets download -d kazauwa/facial-expression-recognition-2013 -p ./ml/data/facial_emotions

# Speech Emotions
kaggle datasets download -d ejlok1/toronto-emotional-speech-set-tess -p ./ml/data/speech_emotions

# Keystroke Data
kaggle datasets download -d KeepItDatsy/typing-speed-dataset -p ./ml/data/keystroke

# Stress Detection
kaggle datasets download -d wharton/health-and-diet-dataset -p ./ml/data/physiological

# Drowsiness
kaggle datasets download -d serenaraju/yawn-detection-dataset -p ./ml/data/drowsiness
```

---

## 📁 Project Structure (ML)

```
server/
├── ml/
│   ├── data/
│   │   ├── facial_emotions/
│   │   ├── speech_emotions/
│   │   ├── keystroke/
│   │   ├── physiological/
│   │   └── drowsiness/
│   ├── models/
│   │   ├── trained_models/
│   │   │   ├── focus_model.pkl
│   │   │   ├── stress_model.pkl
│   │   │   ├── fatigue_model.pkl
│   │   │   └── energy_model.pkl
│   │   └── preprocessing.py
│   ├── train.py
│   ├── evaluate.py
│   ├── config.py
│   └── requirements.txt
├── models/
│   └── mlModel.js (Node wrapper for Python models)
└── server.js
```

---

## 🤖 ML Models to Build

### Model 1: **Focus Score Predictor**
- Features: Keyboard behavior (70%) + Facial expressions (30%)
- Algorithm: Random Forest or Gradient Boosting
- Target: 0-100 continuous score
- Accuracy Goal: ±10 points

### Model 2: **Stress Level Predictor**
- Features: Audio characteristics (50%) + Facial features (30%) + Keyboard (20%)
- Algorithm: Neural Network (2-3 hidden layers)
- Target: 0-100 continuous score
- Accuracy Goal: ±12 points

### Model 3: **Fatigue Level Predictor**
- Features: Keyboard activity (40%) + Eye/face (40%) + Audio (20%)
- Algorithm: SVM or Gradient Boosting
- Target: 0-100 continuous score
- Accuracy Goal: ±15 points

### Model 4: **Energy Level Predictor**
- Features: All features equally weighted + inverse fatigue
- Algorithm: Ensemble (average of other models)
- Target: 100 - Fatigue Level
- Accuracy Goal: Depends on fatigue model

---

## 📊 Data Format Expected by Models

```json
{
  "features": {
    "audio": {
      "volume_db": 65.5,
      "pitch_hz": 150.2,
      "speech_rate_wpm": 120,
      "silence_percent": 10,
      "voice_tone": "calm",
      "confidence": 0.85
    },
    "facial": {
      "detected": true,
      "confidence": 0.92,
      "expression": "neutral",
      "emotion_scores": {
        "angry": 0.05,
        "disgust": 0.02,
        "fear": 0.01,
        "happy": 0.1,
        "neutral": 0.7,
        "sad": 0.05,
        "surprised": 0.07
      }
    },
    "keyboard": {
      "typing_speed_wpm": 75,
      "accuracy_percent": 98,
      "error_rate": 0.02,
      "keys_per_minute": 300,
      "pause_duration_sec": 5,
      "activity_level": 0.8
    }
  },
  "timestamp": "2024-03-23T12:00:00Z"
}
```

---

## Next Steps

1. **Create ML training scripts** (`ml/train.py`, `ml/preprocess.py`)
2. **Download datasets** from Kaggle using the provided links
3. **Preprocess data** into unified feature format
4. **Train 4 models** (Focus, Stress, Fatigue, Energy)
5. **Create Node.js wrapper** to integrate ML models into backend
6. **Replace heuristic rules** with ML predictions
7. **Add model versioning** and performance tracking

Would you like me to:
- ✅ Create the Python ML training scripts?
- ✅ Set up data preprocessing pipeline?
- ✅ Create Node.js model integration layer?
- ✅ All of the above?
