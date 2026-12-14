# 🤖 ML Model Training Quick Start Guide

## Overview

This project now includes a **complete ML pipeline** for cognitive state prediction using Kaggle datasets. The system predicts 4 cognitive metrics:

- **Focus Score** (0-100) - Concentration and attention
- **Stress Level** (0-100) - Mental stress  
- **Fatigue Level** (0-100) - Physical/mental exhaustion
- **Energy Level** (0-100) - Vitality (inverse of fatigue)

---

## 📋 Prerequisites

### 1. Python 3.8+
```bash
python --version  # Should be 3.8 or higher
```

### 2. Install ML Dependencies
```bash
cd server
pip install -r ml/requirements.txt
```

This installs:
- numpy, pandas, scikit-learn, tensorflow
- opencv-python (for image processing)
- librosa (for audio analysis)
- matplotlib, seaborn (for visualization)

### 3. Kaggle API Setup (For Data Download)
```bash
pip install kaggle
```

Then configure credentials:
1. Go to https://www.kaggle.com/settings/account
2. Click "Create New API Token"
3. Save `kaggle.json` to `~/.kaggle/kaggle.json`
4. Run: `chmod 600 ~/.kaggle/kaggle.json`

---

## 🚀 Step-by-Step Training

### Step 1: Download Datasets from Kaggle

```bash
cd server/ml

# Facial Emotion Recognition Dataset
kaggle datasets download -d kazauwa/facial-expression-recognition-2013 -p data/facial_emotions

# Speech Emotion Recognition Dataset  
kaggle datasets download -d ejlok1/toronto-emotional-speech-set-tess -p data/speech_emotions

# Keystroke Dynamics Dataset
kaggle datasets download -d KeepItDatsy/typing-speed-dataset -p data/keystroke

# Drowsiness Detection Dataset
kaggle datasets download -d serenaraju/yawn-detection-dataset -p data/drowsiness

# Stress Detection Physiological Data
kaggle datasets download -d wharton/health-and-diet-dataset -p data/physiological
```

### Step 2: Extract Downloaded Files
```bash
cd data

# Unzip all datasets
unzip "facial_emotions/*.zip"
unzip "speech_emotions/*.zip"  
unzip "keystroke/*.zip"
unzip "drowsiness/*.zip"
unzip "physiological/*.zip"

# Organize extracted files
cd ../
```

### Step 3: Train Models

```bash
# From server/ml directory
python train.py
```

**What happens:**
- ✅ Loads training data
- ✅ Preprocesses sensor features
- ✅ Trains 4 models (Focus, Stress, Fatigue, Energy)
- ✅ Evaluates model performance
- ✅ Saves trained models to `models/trained_models/`
- ✅ Generates `training_results.json` with metrics

**Expected Output:**
```
============================================================
🤖 TRAINING COGNITIVE STATE MODELS
============================================================

📊 Preprocessing data...
Train set size: 800
Test set size: 200

🧠 Training Focus Model (Random Forest)...
  Train - MAE: 8.5, RMSE: 10.2, R²: 0.92
  Test  - MAE: 9.1, RMSE: 11.5, R²: 0.88
  Goal  - MAE: 10.0, RMSE: 12.0
  Status: ✅ PASSED

😰 Training Stress Model (Gradient Boosting)...
  Train - MAE: 10.2, RMSE: 13.0, R²: 0.87
  Test  - MAE: 11.8, RMSE: 14.5, R²: 0.83
  Goal  - MAE: 12.0, RMSE: 15.0
  Status: ✅ PASSED

😴 Training Fatigue Model (SVM)...
  [...]

⚡ Training Energy Model (Ensemble)...
  [...]

💾 Saving models...
  ✅ models/trained_models/focus_score_model.pkl
  ✅ models/trained_models/stress_level_model.pkl
  ✅ models/trained_models/fatigue_level_model.pkl
  ✅ models/trained_models/preprocessor.pkl

📊 Training results saved to models/trained_models/training_results.json

============================================================
✅ TRAINING COMPLETE!
============================================================
```

### Step 4: Start Backend with ML Models

```bash
# In another terminal
npm run dev
```

The backend will:
- ✅ Load trained ML models
- ✅ Use them for predictions instead of heuristics
- ✅ Provide better accuracy and scoring

---

## 📁 ML Pipeline Structure

```
server/ml/
├── config.py                      # Configuration (features, targets, model params)
├── preprocess.py                  # Data preprocessing and feature engineering
├── train.py                       # Training script (main entry point)
├── infer.py                       # Inference (prediction) script
├── requirements.txt               # Python dependencies
│
├── data/
│   ├── facial_emotions/           # Downloaded from Kaggle
│   ├── speech_emotions/
│   ├── keystroke/
│   ├── drowsiness/
│   └── physiological/
│
└── models/
    └── trained_models/
        ├── focus_score_model.pkl       # Trained Random Forest
        ├── stress_level_model.pkl      # Trained Gradient Boosting  
        ├── fatigue_level_model.pkl     # Trained SVM
        ├── preprocessor.pkl             # Feature scaler
        └── training_results.json        # Performance metrics
```

---

## 📊 Training Data Format

The models expect features from 3 modalities:

### Audio Features (6)
- `volume_db` - Decibels
- `pitch_hz` - Frequency  
- `speech_rate_wpm` - Words per minute
- `silence_percent` - % of silence in speech
- `voice_tone` - Categorical: calm, neutral, stressed, excited
- `confidence` - Detection confidence (0-1)

### Facial Features (7)
- `detected` - Face detected (True/False)
- `confidence` - Detection confidence
- `emotion_scores` - Probabilities for 7 emotions
  - angry, disgust, fear, happy, neutral, sad, surprised

### Keyboard Features (6)
- `typing_speed_wpm` - Words per minute
- `accuracy_percent` - % accuracy (0-100)
- `error_rate` - Error rate (0-1)
- `keys_per_minute` - KPM
- `pause_duration_sec` - Seconds since last keystroke
- `activity_level` - Activity percentage (0-1)

---

## 🔍 Model Details

### Focus Score Model
- **Algorithm**: Random Forest Regressor
- **Features**: 70% keyboard + 30% facial
- **Target**: 0-100 continuous score
- **Performance Goal**: MAE ≤ 10, RMSE ≤ 12

### Stress Level Model
- **Algorithm**: Gradient Boosting Regressor
- **Features**: 50% audio + 30% facial + 20% keyboard
- **Target**: 0-100 continuous score
- **Performance Goal**: MAE ≤ 12, RMSE ≤ 15

### Fatigue Level Model
- **Algorithm**: Support Vector Regressor (SVM)
- **Features**: 40% keyboard + 40% facial + 20% audio
- **Target**: 0-100 continuous score
- **Performance Goal**: MAE ≤ 15, RMSE ≤ 18

### Energy Level Model
- **Algorithm**: Ensemble (100 - Fatigue)
- **Target**: 0-100 continuous score
- **Performance Goal**: Depends on fatigue model

---

## 💾 Using Trained Models in Backend

The backend automatically detects and loads trained models:

```javascript
// backend integration (automatic)
const { mlPredictor } = require('./models/mlIntegration');

// Make predictions
const prediction = await mlPredictor.predict({
  audio: { ... },
  facial: { ... },
  keyboard: { ... }
});

// Returns:
{
  focus_score: 82.5,
  stress_level: 35.2,
  fatigue_level: 28.3,
  energy_level: 71.7,
  overall_score: 74.6,
  classification: "focused",
  confidence: 0.85,
  model_version: "1.0-trained"
}
```

---

## 📈 Improving Model Performance

If models don't meet performance targets:

### 1. **Get More Training Data**
- Download additional Kaggle datasets
- Rotate between multiple datasets
- Combine data from multiple sources

### 2. **Feature Engineering**
- Add derived features (ratios, moving averages)
- Normalize/scale features better
- Remove noisy features

### 3. **Hyperparameter Tuning**
- Edit `config.py` to adjust model parameters
- Increase `n_estimators`, `learning_rate`, etc.
- Try different algorithms

### 4. **Data Augmentation**
- Enable in `preprocess.py`: `DataAugmentation.augment_batch()`
- Creates synthetic variations of training data
- Improves generalization

### 5. **Ensemble Methods**
- Combine multiple model predictions
- Weight predictions based on confidence
- Reduce overfitting

---

## 🧪 Testing Models

```bash
# Run inference on test data
cd server/ml
python infer.py < test_sensor_data.json
```

Example test data:
```json
{
  "audio": {
    "volume_db": 65.0,
    "pitch_hz": 155.0,
    "speech_rate_wpm": 120,
    "silence_percent": 15,
    "voice_tone": "neutral",
    "confidence": 0.9
  },
  "facial": {
    "detected": true,
    "confidence": 0.95,
    "emotion_scores": {
      "angry": 0.05,
      "disgust": 0.02,
      "fear": 0.01,
      "happy": 0.1,
      "neutral": 0.7,
      "sad": 0.05,
      "surprised": 0.02
    }
  },
  "keyboard": {
    "typing_speed_wpm": 75,
    "accuracy_percent": 98,
    "error_rate": 0.02,
    "keys_per_minute": 300,
    "pause_duration_sec": 5,
    "activity_level": 0.85
  }
}
```

---

## ⚠️ Troubleshooting

### "ModuleNotFoundError: No module named 'tensorflow'"
```bash
pip install tensorflow scikit-learn numpy pandas
```

### "Connection refused" calling Python from Node.js
- Ensure Python 3.8+ is in PATH
- Test: `python --version`
- Restart backend: `npm run dev`

### Models loading as "fallback-heuristic"
- Check if `models/trained_models/` directory exists
- Verify model `.pkl` files are there
- Re-run training: `python train.py`

### Low model accuracy (after training)
- Get more diverse training data
- Enable data augmentation in `preprocess.py`
- Try different algorithms in `train.py`
- Check feature normalization in `config.py`

---

## 📚 Next Steps

1. **Download Kaggle datasets** ← You are here
2. **Train models** (`python train.py`)
3. **Verify backend loads models** (check logs)
4. **Test predictions** in frontend
5. **Evaluate accuracy** on real user data
6. **Iterate and improve** with feedback

---

## 📖 Additional Resources

- **Kaggle Datasets**: https://www.kaggle.com/datasets
- **scikit-learn Docs**: https://scikit-learn.org
- **TensorFlow Docs**: https://www.tensorflow.org
- **Our Datasets Guide**: See [ML_DATASETS_GUIDE.md](../ML_DATASETS_GUIDE.md)

---

**Ready to get started? Run: `python train.py`**
