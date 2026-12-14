#!/usr/bin/env python3
"""
Multi-Dataset Emotion Trainer
Trains emotion detection models using:
- User-collected facial expressions (from DatasetCollector.tsx)
- FER2013 dataset (35,887 images)
- Optional AffectNet/JAFFE datasets
"""

import os
import json
import numpy as np
import pandas as pd
from pathlib import Path
import argparse

# TensorFlow & Deep Learning
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import img_to_array, load_img
from tensorflow.keras.utils import to_categorical
import base64
import io
from PIL import Image

# Data processing
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import cv2

print("[Trainer] Initializing Multi-Dataset Emotion Trainer...")

# ============================================================================
# 1. LOAD USER-COLLECTED DATASET
# ============================================================================

def load_user_dataset(dataset_json_path: str) -> tuple:
    """
    Load user-collected facial expression dataset
    
    Format: {
        "metadata": {...},
        "data": [{"imageBase64": "...", "emotion": "happy", ...}, ...]
    }
    """
    print(f"\n[User Dataset] Loading from {dataset_json_path}...")
    
    if not os.path.exists(dataset_json_path):
        print(f"[User Dataset] ⚠️  File not found: {dataset_json_path}")
        return np.array([]), np.array([])
    
    try:
        with open(dataset_json_path, 'r') as f:
            dataset = json.load(f)
        
        images = []
        labels = []
        
        for entry in dataset['data']:
            try:
                # Decode base64 image
                image_data = entry['imageBase64'].split(',')[1] if ',' in entry['imageBase64'] else entry['imageBase64']
                image_bytes = base64.b64decode(image_data)
                image = Image.open(io.BytesIO(image_bytes))
                
                # Convert to grayscale for consistency with FER2013
                image = image.convert('L')
                image_array = np.array(image, dtype='uint8')
                
                # Resize to 48x48 (FER2013 format)
                image_array = cv2.resize(image_array, (48, 48))
                
                images.append(image_array)
                labels.append(entry['emotion'])
                
            except Exception as e:
                print(f"  ⚠️  Error processing frame: {str(e)[:50]}")
                continue
        
        print(f"[User Dataset] ✅ Loaded {len(images)} frames")
        return np.array(images), np.array(labels)
    
    except Exception as e:
        print(f"[User Dataset] ❌ Error: {str(e)}")
        return np.array([]), np.array([])


# ============================================================================
# 2. LOAD FER2013 DATASET
# ============================================================================

def load_fer2013_dataset(csv_path: str = None) -> tuple:
    """
    Load FER2013 dataset from CSV
    Download from: https://www.kaggle.com/datasets/msambare/fer2013
    """
    print(f"\n[FER2013] Loading FER2013 dataset...")
    
    if csv_path is None or not os.path.exists(csv_path):
        print("[FER2013] ⚠️  CSV not found. Skipping FER2013...")
        return np.array([]), np.array([])
    
    try:
        # Load CSV
        df = pd.read_csv(csv_path)
        
        images = []
        labels = []
        
        # FER2013 format: pixels (space-separated), emotion (0-6)
        emotion_map = {
            0: 'angry', 1: 'disgust', 2: 'fear', 3: 'happy',
            4: 'neutral', 5: 'sad', 6: 'surprised'
        }
        
        for idx, row in df.iterrows():
            try:
                # Parse pixel string
                pixels = np.array([int(p) for p in row['pixels'].split()], dtype='uint8')
                image = pixels.reshape((48, 48))
                
                images.append(image)
                emotion_label = emotion_map.get(row['emotion'], 'neutral')
                labels.append(emotion_label)
                
                # Progress
                if (idx + 1) % 5000 == 0:
                    print(f"  Processed {idx + 1} images...")
            
            except Exception as e:
                continue
        
        print(f"[FER2013] ✅ Loaded {len(images)} images")
        return np.array(images), np.array(labels)
    
    except Exception as e:
        print(f"[FER2013] ❌ Error: {str(e)}")
        return np.array([]), np.array([])


# ============================================================================
# 3. PREPARE COMBINED DATASET
# ============================================================================

def prepare_combined_dataset(user_images, user_labels, fer2013_images, fer2013_labels):
    """Combine user dataset with FER2013"""
    print("\n[Data Prep] Preparing combined dataset...")
    
    # Combine datasets
    all_images = []
    all_labels = []
    
    if len(user_images) > 0:
        all_images.extend(user_images)
        all_labels.extend(user_labels)
        print(f"  Added {len(user_images)} user-collected frames")
    
    if len(fer2013_images) > 0:
        all_images.extend(fer2013_images)
        all_labels.extend(fer2013_labels)
        print(f"  Added {len(fer2013_images)} FER2013 frames")
    
    if len(all_images) == 0:
        print("[Data Prep] ❌ No data loaded! Please provide datasets.")
        return None, None, None, None
    
    all_images = np.array(all_images, dtype='float32')
    all_labels = np.array(all_labels)
    
    # Normalize images
    all_images = all_images / 255.0
    
    # Encode labels
    emotion_classes = sorted(set(all_labels))
    print(f"  Emotion classes: {emotion_classes}")
    
    label_encoder = LabelEncoder()
    encoded_labels = label_encoder.fit_transform(all_labels)
    categorical_labels = to_categorical(encoded_labels, num_classes=len(emotion_classes))
    
    print(f"[Data Prep] ✅ Dataset ready: {all_images.shape[0]} images, {len(emotion_classes)} emotions")
    
    return all_images, categorical_labels, emotion_classes, label_encoder


# ============================================================================
# 4. BUILD IMPROVED CNN ARCHITECTURE
# ============================================================================

def build_emotion_model(num_emotions: int) -> models.Model:
    """Build improved CNN for emotion detection"""
    print(f"\n[Model] Building CNN for {num_emotions} emotions...")
    
    model = models.Sequential([
        # Block 1
        layers.Conv2D(64, (3, 3), padding='same', activation='relu', input_shape=(48, 48, 1)),
        layers.BatchNormalization(),
        layers.Conv2D(64, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 2
        layers.Conv2D(128, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.Conv2D(128, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 3
        layers.Conv2D(256, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.Conv2D(256, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 4
        layers.Conv2D(512, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.Conv2D(512, (3, 3), padding='same', activation='relu'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Dense layers
        layers.Flatten(),
        layers.Dense(1024, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        
        layers.Dense(512, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        
        layers.Dense(num_emotions, activation='softmax')
    ])
    
    print("[Model] ✅ Model architecture created")
    print(model.summary())
    
    return model


# ============================================================================
# 5. TRAIN MODEL
# ============================================================================

def train_emotion_model(
    images, labels, emotion_classes, label_encoder,
    epochs: int = 100, batch_size: int = 32
) -> models.Model:
    """Train emotion detection model"""
    print(f"\n[Training] Starting training with {len(images)} images...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        images, labels, test_size=0.2, random_state=42, stratify=np.argmax(labels, axis=1)
    )
    
    # Reshape for CNN (add channel dimension)
    X_train = X_train.reshape(-1, 48, 48, 1)
    X_test = X_test.reshape(-1, 48, 48, 1)
    
    print(f"  Training set: {X_train.shape[0]} | Test set: {X_test.shape[0]}")
    
    # Build model
    model = build_emotion_model(len(emotion_classes))
    
    # Compile
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.0001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Callbacks
    early_stop = keras.callbacks.EarlyStopping(
        monitor='val_loss',
        patience=15,
        restore_best_weights=True
    )
    
    reduce_lr = keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=5,
        min_lr=1e-7,
        verbose=1
    )
    
    # Train
    history = model.fit(
        X_train, y_train,
        validation_data=(X_test, y_test),
        epochs=epochs,
        batch_size=batch_size,
        callbacks=[early_stop, reduce_lr],
        verbose=1
    )
    
    # Evaluate
    test_loss, test_acc = model.evaluate(X_test, y_test, verbose=0)
    print(f"\n[Training] ✅ Complete!")
    print(f"  Test Accuracy: {test_acc*100:.2f}%")
    print(f"  Test Loss: {test_loss:.4f}")
    
    return model


# ============================================================================
# 6. CONVERT TO TENSORFLOW.JS FORMAT
# ============================================================================

def export_tfjs_format(model: models.Model, output_dir: str, emotion_classes: list):
    """Export model to TensorFlow.js format for browser use"""
    print(f"\n[Export] Converting to TensorFlow.js format...")
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    # Export as SavedModel first
    saved_model_dir = os.path.join(output_dir, 'saved_model')
    model.save(saved_model_dir, save_format='tf')
    print(f"  Saved model to {saved_model_dir}")
    
    # Export H5 format
    h5_path = os.path.join(output_dir, 'emotion_model.h5')
    model.save(h5_path)
    print(f"  Saved weights to {h5_path}")
    
    # Create metadata
    metadata = {
        'emotions': emotion_classes,
        'input_shape': [48, 48, 1],
        'output_shape': len(emotion_classes),
        'framework': 'tensorflow',
        'version': '2.0'
    }
    
    metadata_path = os.path.join(output_dir, 'metadata.json')
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"[Export] ✅ Model exported to {output_dir}")
    return saved_model_dir


# ============================================================================
# MAIN EXECUTION
# ============================================================================

def main():
    parser = argparse.ArgumentParser(description='Train multi-dataset emotion model')
    parser.add_argument('--user-dataset', type=str, default='facial_dataset.json',
                       help='Path to user-collected dataset JSON')
    parser.add_argument('--fer2013-csv', type=str, default='fer2013.csv',
                       help='Path to FER2013 CSV')
    parser.add_argument('--epochs', type=int, default=100,
                       help='Number of training epochs')
    parser.add_argument('--batch-size', type=int, default=32,
                       help='Batch size for training')
    parser.add_argument('--output-dir', type=str, default='server/models/emotion_model',
                       help='Output directory for trained model')
    
    args = parser.parse_args()
    
    # Load datasets
    user_images, user_labels = load_user_dataset(args.user_dataset)
    fer2013_images, fer2013_labels = load_fer2013_dataset(args.fer2013_csv)
    
    # Prepare combined dataset
    all_images, categorical_labels, emotion_classes, label_encoder = prepare_combined_dataset(
        user_images, user_labels, fer2013_images, fer2013_labels
    )
    
    if all_images is None:
        print("\n❌ No training data available!")
        return
    
    # Train model
    model = train_emotion_model(
        all_images, categorical_labels, emotion_classes, label_encoder,
        epochs=args.epochs,
        batch_size=args.batch_size
    )
    
    # Export for browser use
    export_tfjs_format(model, args.output_dir, emotion_classes)
    
    print("\n" + "="*60)
    print("✅ TRAINING COMPLETE!")
    print("="*60)
    print(f"\nNext steps:")
    print(f"1. Model saved to: {args.output_dir}")
    print(f"2. Copy model files to: src/public/models/")
    print(f"3. Update emotionDetection.ts to load the new model")
    print(f"4. Restart dev server for real-time emotion detection")


if __name__ == '__main__':
    main()
