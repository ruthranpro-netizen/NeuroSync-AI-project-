#!/usr/bin/env python3
"""
Emotion Detection Model Training on FER2013 Dataset
Trains a CNN model to detect 7 emotions: angry, disgust, fear, happy, neutral, sad, surprise
"""

import os
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import pickle

print("=" * 60)
print("EMOTION DETECTION MODEL TRAINER")
print("=" * 60)

# Check for FER2013 dataset
FER2013_PATH = "server/ml/datasets/fer2013/fer2013.csv"

if not os.path.exists(FER2013_PATH):
    print("\n❌ FER2013 dataset not found!")
    print(f"Expected path: {FER2013_PATH}")
    print("\n📥 To download FER2013 dataset:")
    print("1. Visit: https://www.kaggle.com/datasets/msambare/fer2013")
    print("2. Download fer2013.csv")
    print("3. Place in: server/ml/datasets/fer2013/")
    print("4. Run this script again")
    exit(1)

print(f"\n✅ Loading FER2013 dataset from: {FER2013_PATH}")

# Load FER2013 data
try:
    data = []
    emotions = []
    emotion_map = {
        0: 'angry',
        1: 'disgust',
        2: 'fear',
        3: 'happy',
        4: 'neutral',
        5: 'sad',
        6: 'surprise'
    }
    
    with open(FER2013_PATH, 'r') as file:
        header = file.readline()
        count = 0
        for line in file:
            parts = line.strip().split(',')
            if len(parts) >= 3:
                emotion = int(parts[0])
                pixels = np.array(parts[1].split(), dtype=np.uint8).reshape(48, 48, 1)
                usage = parts[2]  # training, testing, publictest, privatetest
                
                data.append(pixels / 255.0)
                emotions.append(emotion)
                count += 1
                
                if count % 5000 == 0:
                    print(f"  Loaded {count} images...")
    
    print(f"\n✅ Loaded {len(data)} images from FER2013")
    
    # Convert to numpy arrays
    X = np.array(data)
    y = np.array(emotions)
    
    # Split into train/test (80/20)
    split_idx = int(len(X) * 0.8)
    X_train, X_test = X[:split_idx], X[split_idx:]
    y_train, y_test = y[:split_idx], y[split_idx:]
    
    print(f"  Training set: {X_train.shape}")
    print(f"  Test set: {X_test.shape}")
    
    # One-hot encode labels
    y_train_one_hot = keras.utils.to_categorical(y_train, 7)
    y_test_one_hot = keras.utils.to_categorical(y_test, 7)
    
    print("\n🧠 Building emotion detection model...")
    
    # CNN Model for emotion detection
    model = keras.Sequential([
        layers.Input(shape=(48, 48, 1)),
        
        # Block 1
        layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 2
        layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 3
        layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Flatten and Dense
        layers.Flatten(),
        layers.Dense(512, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        
        # Output
        layers.Dense(7, activation='softmax')
    ])
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    print(model.summary())
    
    print("\n🎓 Training emotion detection model...")
    print("   This may take 30-60 minutes depending on your GPU...\n")
    
    history = model.fit(
        X_train, y_train_one_hot,
        batch_size=64,
        epochs=100,
        validation_data=(X_test, y_test_one_hot),
        verbose=1,
        callbacks=[
            keras.callbacks.EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True),
            keras.callbacks.ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=3, min_lr=1e-6),
        ]
    )
    
    # Evaluate
    test_loss, test_accuracy = model.evaluate(X_test, y_test_one_hot, verbose=0)
    print(f"\n✅ Model Training Complete!")
    print(f"   Test Accuracy: {test_accuracy*100:.2f}%")
    print(f"   Test Loss: {test_loss:.4f}")
    
    # Save model
    output_dir = "server/ml/models/emotion_detection"
    os.makedirs(output_dir, exist_ok=True)
    
    model.save(f"{output_dir}/emotion_model.h5")
    print(f"\n💾 Model saved to: {output_dir}/emotion_model.h5")
    
    # Also save as TensorFlow.js format for web
    print("\n🔄 Converting to TensorFlow.js format...")
    import tensorflowjs as tfjs
    tfjs.converters.save_keras_model(model, f"{output_dir}/tfjs")
    print(f"✅ TensorFlow.js model saved to: {output_dir}/tfjs/")
    
    print("\n📝 Emotion classes trained:")
    for idx, emotion in emotion_map.items():
        print(f"   {idx}: {emotion}")
    
    print("\n" + "=" * 60)
    print("✅ TRAINING COMPLETE!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Deploy the model to your frontend")
    print("2. Use it for real-time emotion detection")
    print("3. Integrate with your Live Monitor page")
    
except Exception as e:
    print(f"\n❌ Error during training: {e}")
    print(f"   {type(e).__name__}")
    import traceback
    traceback.print_exc()
    exit(1)
