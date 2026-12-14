"""
Data Preprocessing Pipeline
Converts raw sensor data into ML-ready features
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler, RobustScaler
from sklearn.decomposition import PCA
import json
from pathlib import Path
import config

class DataPreprocessor:
    def __init__(self, scaler_type='StandardScaler'):
        """Initialize preprocessor with specified scaler"""
        if scaler_type == 'StandardScaler':
            self.scaler = StandardScaler()
        elif scaler_type == 'MinMaxScaler':
            self.scaler = MinMaxScaler()
        elif scaler_type == 'RobustScaler':
            self.scaler = RobustScaler()
        else:
            self.scaler = StandardScaler()
        
        self.feature_names = config.ALL_FEATURES
        self.targets = config.TARGETS
        self.is_fitted = False
    
    def normalize_voice_tone(self, voice_tone):
        """Convert voice tone to one-hot encoded features"""
        tone_mapping = {
            'calm': [1, 0, 0, 0],
            'neutral': [0, 1, 0, 0],
            'stressed': [0, 0, 1, 0],
            'excited': [0, 0, 0, 1]
        }
        return tone_mapping.get(voice_tone, [0, 1, 0, 0])  # default to neutral
    
    def normalize_emotion_scores(self, emotion_scores):
        """Extract emotion probabilities"""
        emotions = [
            emotion_scores.get('angry', 0.0),
            emotion_scores.get('disgust', 0.0),
            emotion_scores.get('fear', 0.0),
            emotion_scores.get('happy', 0.0),
            emotion_scores.get('neutral', 0.5),
            emotion_scores.get('sad', 0.0),
            emotion_scores.get('surprised', 0.0)
        ]
        return emotions
    
    def preprocess_sample(self, raw_data):
        """
        Convert raw sensor data to feature vector
        
        Input:
        {
            "audio": { "volume_db": 65.5, "pitch_hz": 150, ... },
            "facial": { "detected": True, "emotion_scores": {...}, ... },
            "keyboard": { "typing_speed_wpm": 75, ... }
        }
        
        Output:
        numpy array of shape (len(ALL_FEATURES),)
        """
        
        features = []
        
        # Audio features
        audio = raw_data.get('audio', {})
        features.extend([
            audio.get('volume_db', 0),
            audio.get('pitch_hz', 0),
            audio.get('speech_rate_wpm', 0),
            audio.get('silence_percent', 0),
            *self.normalize_voice_tone(audio.get('voice_tone', 'neutral')),
            audio.get('confidence', 0)
        ])
        
        # Facial features
        facial = raw_data.get('facial', {})
        features.append(1 if facial.get('detected', False) else 0)
        features.append(facial.get('confidence', 0))
        
        emotion_scores = facial.get('emotion_scores', {})
        features.extend(self.normalize_emotion_scores(emotion_scores))
        
        # Keyboard features
        keyboard = raw_data.get('keyboard', {})
        features.extend([
            keyboard.get('typing_speed_wpm', 0),
            keyboard.get('accuracy_percent', 0) / 100,  # normalize to 0-1
            keyboard.get('error_rate', 0),
            keyboard.get('keys_per_minute', 0) / 500,   # normalize
            keyboard.get('pause_duration_sec', 0),
            keyboard.get('activity_level', 0)
        ])
        
        return np.array(features)
    
    def fit(self, X):
        """Fit the scaler to training data"""
        self.scaler.fit(X)
        self.is_fitted = True
    
    def transform(self, X):
        """Scale features"""
        if not self.is_fitted:
            raise ValueError("Preprocessor not fitted yet. Call fit() first.")
        return self.scaler.transform(X)
    
    def fit_transform(self, X):
        """Fit and transform in one step"""
        self.fit(X)
        return self.transform(X)
    
    def preprocess_batch(self, raw_samples):
        """
        Convert batch of raw sensor readings to feature matrix
        
        Input: List of raw data dicts
        Output: numpy array of shape (n_samples, n_features)
        """
        features_list = []
        for sample in raw_samples:
            features = self.preprocess_sample(sample)
            features_list.append(features)
        
        X = np.array(features_list)
        
        if config.SCALE_FEATURES:
            X = self.transform(X)
        
        return X
    
    def save_preprocessor(self, path):
        """Save scaler state for inference"""
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        import joblib
        joblib.dump(self.scaler, path)
    
    def load_preprocessor(self, path):
        """Load saved scaler"""
        import joblib
        self.scaler = joblib.load(path)
        self.is_fitted = True


class DataAugmentation:
    """Augment training data for better generalization"""
    
    @staticmethod
    def add_gaussian_noise(X, noise_level=0.05):
        """Add small Gaussian noise to features"""
        noise = np.random.normal(0, noise_level, X.shape)
        return X + noise
    
    @staticmethod
    def time_series_shift(X, shift_percent=0.05):
        """Slightly shift feature values to create variations"""
        shift = np.random.uniform(-shift_percent, shift_percent, X.shape)
        return X * (1 + shift)
    
    @staticmethod
    def augment_batch(X, augmentation_factor=2):
        """
        Create augmented copies of training data
        augmentation_factor: number of augmented copies per original sample
        """
        augmented = [X]
        
        for _ in range(augmentation_factor - 1):
            # Combine noise and shift for variety
            augmented_X = DataAugmentation.add_gaussian_noise(X, noise_level=0.03)
            augmented_X = DataAugmentation.time_series_shift(augmented_X, shift_percent=0.05)
            augmented.append(augmented_X)
        
        return np.vstack(augmented)


def create_synthetic_dataset(n_samples=1000):
    """
    Create synthetic training data for initial model development
    Use real Kaggle data once downloaded
    """
    preprocessor = DataPreprocessor()
    
    X_list = []
    y_dict = {target: [] for target in config.TARGETS}
    
    for _ in range(n_samples):
        # Generate realistic random sensor readings
        sample = {
            'audio': {
                'volume_db': np.random.normal(65, 10),
                'pitch_hz': np.random.normal(150, 30),
                'speech_rate_wpm': np.random.normal(120, 20),
                'silence_percent': np.random.normal(15, 10),
                'voice_tone': np.random.choice(['calm', 'neutral', 'stressed', 'excited']),
                'confidence': np.random.uniform(0.7, 1.0)
            },
            'facial': {
                'detected': True,
                'confidence': np.random.uniform(0.8, 1.0),
                'emotion_scores': {
                    'angry': np.random.uniform(0, 0.2),
                    'disgust': np.random.uniform(0, 0.1),
                    'fear': np.random.uniform(0, 0.1),
                    'happy': np.random.uniform(0, 0.3),
                    'neutral': np.random.uniform(0.3, 0.7),
                    'sad': np.random.uniform(0, 0.1),
                    'surprised': np.random.uniform(0, 0.2)
                }
            },
            'keyboard': {
                'typing_speed_wpm': np.random.normal(70, 15),
                'accuracy_percent': np.random.normal(95, 5),
                'error_rate': np.random.uniform(0, 0.1),
                'keys_per_minute': np.random.normal(280, 50),
                'pause_duration_sec': np.random.exponential(5),
                'activity_level': np.random.uniform(0.5, 1.0)
            }
        }
        
        X_list.append(preprocessor.preprocess_sample(sample))
        
        # Generate correlated targets
        y_dict['focus_score'].append(np.random.uniform(30, 95))
        y_dict['stress_level'].append(np.random.uniform(10, 80))
        y_dict['fatigue_level'].append(np.random.uniform(20, 75))
        y_dict['energy_level'].append(np.random.uniform(30, 90))
    
    X = np.array(X_list)
    y = {target: np.array(values) for target, values in y_dict.items()}
    
    return X, y


if __name__ == '__main__':
    # Test preprocessing on synthetic data
    print("Creating synthetic dataset...")
    X, y = create_synthetic_dataset(n_samples=500)
    
    print(f"Features shape: {X.shape}")
    print(f"Target shapes: {[(target, y[target].shape) for target in y]}")
    print("\nPreprocessor ready for model training!")
