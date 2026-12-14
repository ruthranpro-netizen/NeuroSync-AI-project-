# Multi-Dataset Emotion Detection System

## 🎯 Overview

This system enables you to collect your own facial expression data and train accurate real-time emotion recognition models. The pipeline combines:

- **Your Personal Data**: Collected via the DatasetCollector component
- **FER2013 Dataset**: 35,887 labeled facial expressions (7 emotions)
- **AffectNet Dataset** (optional): 400K+ images with higher accuracy
- **JAFFE Dataset** (optional): Japanese facial expressions

## 📋 System Architecture

```
1. Collection Phase
   └─> DatasetCollector.tsx (React Component)
       - Real-time webcam feed
       - Label expressions with emotion
       - Export as JSON

2. Combined Dataset
   └─> train_multi_dataset_model.py (Python)
       - Load user-collected frames
       - Load FER2013 (optional)
       - Combine & normalize
       - 52K+ total images

3. Training Phase
   └─> CNN with 5 layers
       - 64 → 128 → 256 → 512 channels
       - Batch normalization
       - Dropout regularization
       - Early stopping

4. Export & Deploy
   └─> TensorFlow.js format
       - Browser-compatible
       - model.json + weights.bin
       - ~50-100MB

5. Real-Time Inference
   └─> emotionDetection.ts
       - Load trained model
       - Process 48×48 face images
       - Return confidence scores
```

## 🚀 Quick Start

### Step 1: Collect Dataset (5-10 minutes)

1. Open app at **http://localhost:8000**
2. Login to your account
3. Go to **Sidebar → Collect Data**
4. Click **"Start Recording"**
5. Select emotion: **Neutral, Happy, Sad, Angry, Surprised**
6. Make the expression naturally for 10-30 seconds
7. Repeat for each emotion (target: 200+ frames per emotion)
8. Click **"Export Dataset"** → saves as `facial_dataset_XXXXX.json`

**Collection Tips:**
- ✓ Good lighting (face clearly visible)
- ✓ Vary angles (left, right, look up/down)
- ✓ Different intensities (mild → strong expressions)
- ✓ Multiple sessions (different backgrounds/lighting)
- ✓ At least 1000 total frames for best results

### Step 2: Download Optional Datasets

#### FER2013 (Recommended - 35K images)
```bash
# Download from Kaggle
https://www.kaggle.com/datasets/msambare/fer2013

# Extract to:
server/datasets/fer2013.csv
```

#### AffectNet (Advanced - 400K images, 75% accuracy)
```bash
# Download from:
http://mohammadmahoor.com/affectnet/

# Extract images & convert to CSV format
python3 server/ml/convert_affectnet_to_csv.py
```

#### JAFFE (Quick - 213 images, 88% baseline)
```bash
# Download from:
http://www.kasrl.org/jaffe.html

# Already compatible with training pipeline
```

### Step 3: Train Model

#### Basic Training (User Data Only)
```bash
cd "c:\Users\ruthr\OneDrive\Desktop\sample 2 - Copy"

# Copy your exported dataset
cp ~/Downloads/facial_dataset_*.json facial_dataset.json

# Train
python3 server/ml/train_multi_dataset_model.py \
  --user-dataset facial_dataset.json \
  --epochs 50 \
  --output-dir server/models/emotion_model
```

**Expected:**
- Training time: 5-10 minutes
- Accuracy: 65-75% (personal data)

#### Advanced Training (User + FER2013)
```bash
python3 server/ml/train_multi_dataset_model.py \
  --user-dataset facial_dataset.json \
  --fer2013-csv server/datasets/fer2013.csv \
  --epochs 100 \
  --batch-size 32 \
  --output-dir server/models/emotion_model
```

**Expected:**
- Training time: 1-2 hours
- Accuracy: 72-78% (combined data)
- Memory: 4GB+ RAM

#### Advanced Training (User + FER2013 + AffectNet)
```bash
python3 server/ml/train_multi_dataset_model.py \
  --user-dataset facial_dataset.json \
  --fer2013-csv server/datasets/fer2013.csv \
  --affectnet-csv server/datasets/affectnet.csv \
  --epochs 200 \
  --batch-size 64 \
  --output-dir server/models/emotion_model
```

**Expected:**
- Training time: 4-6 hours (GPU recommended)
- Accuracy: 76-82%
- Memory: 8GB+ RAM

### Step 4: Prepare Model for Browser

After training completes:

```bash
# Create public models directory
mkdir -p public/models/emotion_model

# Copy trained model
cp -r server/models/emotion_model/* public/models/emotion_model/
```

The script outputs these files:
- `model.json` - Model architecture & weights mapping
- `*.bin` - Binary weight files
- `metadata.json` - Emotion classes & configuration

### Step 5: Deploy & Test

1. **Restart dev server** (changes reflect automatically)
2. Go to **Live Monitor**
3. Click **"Start Monitoring"**
4. Make expressions → See live scores update!

**Expected accuracies:**
- Neutral: 85%+
- Happy: 90%+
- Sad: 75%+
- Angry: 70%+
- Surprised: 80%+

## 📊 Dataset Formats

### DatasetCollector Export Format

```json
{
  "metadata": {
    "totalFrames": 1250,
    "collectionDate": "2024-03-24T10:30:00Z",
    "emotions": {
      "neutral": 250,
      "happy": 300,
      "sad": 250,
      "angry": 200,
      "surprised": 250
    }
  },
  "data": [
    {
      "imageBase64": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
      "emotion": "happy",
      "timestamp": 1711270200000
    }
  ]
}
```

### FER2013 Format

```csv
emotion,pixels,Usage
0,70 80 82 72 58 58 60...,"Training"
3,178 180 176 167 155...,"Training"
```

Emotions: 0=Angry, 1=Disgust, 2=Fear, 3=Happy, 4=Neutral, 5=Sad, 6=Surprised

## 🔧 Troubleshooting

### Model Not Loading in Browser
```
Error: Model not found at http://localhost:8000/models/...
```
**Solution:**
- Verify files exist in `public/models/emotion_model/`
- Check file permissions
- Restart dev server: `npm run dev`

### Out of Memory During Training
```
CUDA out of memory or allocation failed
```
**Solutions:**
- Reduce batch size: `--batch-size 16`
- Use fewer epochs: `--epochs 50`
- Train on CPU: No GPU config needed

### Low Test Accuracy
```
Test Accuracy: 42.3%
```
**Causes & Solutions:**
- Insufficient data: Collect 500+ frames per emotion
- Imbalanced data: Equal frames per emotion
- Poor lighting: Re-collect in good lighting
- Model underfitting: Train longer epochs
- Dataset quality: Verify exported JSON integrity

### Dataset Collection Issues

**Face not detected:**
- Better lighting (side lighting helps)
- Face closer to camera (fill 50% of frame)
- Direct eye contact with camera

**Frames not saving:**
- Check browser console (F12)
- Allow camera permission
- Ensure sufficient disk space

## 💡 Advanced Features

### Custom Emotion Categories

Modify `emotionClasses` in training:

```python
emotion_map = {
    0: 'angry', 1: 'contempt', 2: 'disgusted', 
    3: 'fearful', 4: 'happy', 5: 'neutral',
    6: 'sad', 7: 'surprised'
}
# 8 emotions instead of 5
```

### Data Augmentation

Enable in training script:

```python
from tensorflow.keras.preprocessing.image import ImageDataGenerator

augmentor = ImageDataGenerator(
    rotation_range=15,
    width_shift_range=0.1,
    height_shift_range=0.1,
    zoom_range=0.2,
    horizontal_flip=True
)
```

### Ensemble Model

Combine multiple models:

```python
model1 = load_model('emotion_model_v1.h5')
model2 = load_model('emotion_model_v2.h5')

ensemble_pred = (model1.predict(x) + model2.predict(x)) / 2
```

### Transfer Learning

Use pre-trained MobileNetV2:

```python
base_model = MobileNetV2(input_shape=(48, 48, 3), include_top=False)
base_model.trainable = False  # Freeze weights

model = Sequential([
    base_model,
    GlobalAveragePooling2D(),
    Dense(256, activation='relu'),
    Dropout(0.5),
    Dense(5, activation='softmax')
])
```

## 📈 Performance Metrics

### Training Progress Indicators

```
Epoch 10/100
32/32 [=====>] - 2.3s - loss: 0.8234 - accuracy: 0.6145 
                      - val_loss: 0.9123 - val_accuracy: 0.5834
```

- **loss** < 0.5: Good training
- **val_loss** > loss? = Overfitting (use more dropout)
- **accuracy** < 0.6? = Collect more data

### Real-Time Inference Metrics

```
[EmotionDetect] Detected: happy Score: 0.87 
Details: { happy: 0.87, sad: 0.05, neutral: 0.04, angry: 0.03, surprised: 0.01 }
```

- Processing time: < 50ms per frame (30 FPS)
- Confidence > 0.7: High confidence
- Confidence 0.3-0.7: Mixed emotions

## 🔐 Privacy & Security

- **Local Processing**: All inference happens in browser
- **No Model Upload**: Models stored locally in `public/models/`
- **No Data Persistence**: Camera feed not saved (except exports)
- **Optional Sharing**: Only export if you want to share dataset

## 📚 References

- MediaPipe Face Mesh: [github.com/google/mediapipe](https://github.com/google/mediapipe)
- TensorFlow.js Docs: [js.tensorflow.org](https://js.tensorflow.org/)
- FER2013 Dataset: [Kaggle](https://www.kaggle.com/datasets/msambare/fer2013)
- Emotion Recognition Research: [IEEE Xplore](https://ieeexplore.ieee.org/)

## 🎓 Learning Resources

### Emotion Recognition Basics
- How facial muscles work: FACS coding system
- 7 basic emotions: Happy, Sad, Angry, Fear, Surprise, Disgust, Neutral
- 6 universal emotions (Ekman & Friesen)

### Model Architecture Deep Dive
1. Conv2D: Extract features (edges, shapes)
2. BatchNorm: Stabilize learning
3. MaxPool: Reduce dimensions
4. Dropout: Prevent overfitting

### Dataset Best Practices
- Class balance: Equal samples per emotion
- Augmentation: Rotate, crop, brighten
- Validation split: 80/20 train/test
- Cross-validation: K-fold for robustness

## 📞 Support

For issues:
1. Check console logs (F12 in browser)
2. Review this guide's troubleshooting section
3. Check training logs: `server/ml/training.log`
4. Verify dataset format with `verify_dataset.py`

---

**Happy training! 🚀**
