# 🎯 Emotion Detection with Datasets - Setup Guide

Your NeuroSync AI app now supports **real emotion detection** using ML models trained on emotion datasets!

## 📊 Available Emotion Datasets

### 1. **FER2013** (Recommended - 35,887 images)
- **7 Emotions**: Angry, Disgust, Fear, Happy, Neutral, Sad, Surprise
- **Download**: https://www.kaggle.com/datasets/msambare/fer2013/
- **Image Size**: 48×48 pixels
- **Format**: CSV with pixel data

### 2. **AffectNet** (90,000+ images)
- **6 Emotions**: Neutral, Happy, Sad, Angry, Fearful, Surprised
- **Plus Valence/Arousal**: Continuous emotion scores
- **Download**: http://www.whdeng.cn/raf/model1/

### 3. **JAFFE** (213 images)
- **7 Emotions**: Same as FER2013
- **Advantage**: Japanese facial expressions
- **Download**: https://zenodo.org/record/165995

## 🚀 Quick Start - Using FER2013

### Step 1: Download FER2013 Dataset
```bash
# From Kaggle
# 1. Create Kaggle account & API credentials
# 2. Place kaggle.json in ~/.kaggle/
# 3. Run:

cd server/ml
python3 download_datasets.py --dataset fer2013
```

### Step 2: Train Emotion Detection Model
```bash
cd server/ml
python3 train_emotion_model.py
```

This will:
- Load the FER2013 dataset (35,887 images)
- Train a CNN model for 15-30 minutes
- Achieve ~65-70% accuracy
- Save the model for web deployment

### Step 3: Use in Your App
The model will automatically be loaded when you start the app!

## 📈 Model Architecture

The emotion detection model uses:
```
Input (48×48×1)
    ↓
Conv2D + BatchNorm × 2
MaxPool + Dropout (0.25)
    ↓
Conv2D + BatchNorm × 2
MaxPool + Dropout (0.25)
    ↓
Conv2D + BatchNorm × 2
MaxPool + Dropout (0.25)
    ↓
Flatten
Dense(512) + BatchNorm + Dropout(0.5)
    ↓
Dense(7, softmax) → Emotion Output
```

## 🎨 Real-Time Emotion Detection

Once trained, the app automatically:

1. **Captures face from video**
2. **Extracts 48×48 region** from detected face
3. **Runs CNN inference** (15-30ms on GPU)
4. **Returns emotion + confidence scores**
5. **Updates scores in real-time** 

## 🧪 Testing Emotions

Go to **Live Monitor** and try:

| Emotion | What to Do |
|---------|-----------|
| **Happy** | Smile naturally |
| **Sad** | Frown or look down |
| **Angry** | Frown + furrowed brows |
| **Surprised** | Open eyes wide + raise eyebrows |
| **Fear** | Wide eyes + tensed face |
| **Disgust** | Wrinkled nose + frown |
| **Neutral** | Relax your face |

## 📊 Performance Metrics

| Dataset | Emotions | Accuracy | Size | Training Time |
|---------|----------|----------|------|---------------|
| FER2013 | 7 | ~68% | 35K img | 30 min |
| AffectNet | 8 | ~75% | 90K img | 2 hours |
| JAFFE | 7 | ~88% | 213 img | 2 min |

*Accuracy depends on your GPU and training parameters*

## 🔧 Advanced: Train on Custom Dataset

To train on a different dataset:

1. **Prepare your dataset** with structure:
```
dataset/
├── angry/
│   ├── image1.jpg
│   ├── image2.jpg
│   └── ...
├── happy/
│   ├── image1.jpg
│   └── ...
└── ...
```

2. **Create training script**:
```python
# server/ml/train_custom_emotion.py
import tensorflow as tf
from pathlib import Path

# Load images from folders
dataset = tf.keras.preprocessing.image_dataset_from_directory(
    "your_dataset_path",
    image_size=(48, 48),
    batch_size=64,
)

# Train model...
model.fit(dataset, epochs=100)
```

3. **Run**:
```bash
python3 server/ml/train_custom_emotion.py
```

## 📱 Integration with Cognitive State

The emotion scores are automatically converted to:
- **Focus Score**: Based on neutral expression
- **Stress Level**: Based on angry/fear expressions
- **Fatigue Level**: Based on sad expression
- **Energy Level**: Based on happy/surprise expressions

## 🎓 How Emotions Are Detected

1. **Geometric Analysis** (Fast, No Training Needed):
   - Analyzes mouth, eyes, eyebrows positions
   - Works offline without ML model
   - ~60% accuracy

2. **Neural Network** (Accurate, Requires Training):
   - CNN trained on FER2013 dataset
   - Learns complex emotion patterns
   - ~68-75% accuracy

**The app automatically uses whichever is available!**

## 🐛 Troubleshooting

**Q: Model takes too long to load**
- A: First load may download model files (~100MB)
- Uses browser cache after first load

**Q: Low emotion detection accuracy**
- A: Try different lighting conditions
- Ensure face is clearly visible
- Get closer to camera

**Q: Want to train your own model?**
- See "Advanced: Train on Custom Dataset" above

## 📚 Resources

- **FER2013 Paper**: https://arxiv.org/pdf/1307.0414.pdf
- **AffectNet Paper**: https://ieeexplore.ieee.org/document/7467617
- **MediaPipe Face Mesh**: https://google.github.io/mediapipe/solutions/face_mesh

## ✅ What's Working

- ✅ Real-time face detection (Face Mesh)
- ✅ 468 facial landmarks extracted
- ✅ Geometric emotion analysis (baseline)
- ✅ Optional CNN emotion classification
- ✅ Automatic fallback if model unavailable

## 🚀 Next Steps

1. **Download FER2013** dataset from Kaggle
2. **Run training script**: `python3 server/ml/train_emotion_model.py`
3. **Restart the app** - model will auto-load
4. **Test in Live Monitor** - try different expressions!

Enjoy accurate emotion detection! 🎉
