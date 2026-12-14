"""
Configuration for ML Training Pipeline
"""

# Data paths
DATA_DIR = './ml/data'
MODEL_DIR = './ml/models/trained_models'

# Feature columns
AUDIO_FEATURES = [
    'volume_db',
    'pitch_hz', 
    'speech_rate_wpm',
    'silence_percent',
    'voice_tone_calm',
    'voice_tone_neutral',
    'voice_tone_stressed',
    'voice_tone_excited',
    'confidence'
]

FACIAL_FEATURES = [
    'detected',
    'confidence',
    'emotion_angry',
    'emotion_disgust',
    'emotion_fear',
    'emotion_happy',
    'emotion_neutral',
    'emotion_sad',
    'emotion_surprised'
]

KEYBOARD_FEATURES = [
    'typing_speed_wpm',
    'accuracy_percent',
    'error_rate',
    'keys_per_minute',
    'pause_duration_sec',
    'activity_level'
]

ALL_FEATURES = AUDIO_FEATURES + FACIAL_FEATURES + KEYBOARD_FEATURES

# Target metrics
TARGETS = ['focus_score', 'stress_level', 'fatigue_level', 'energy_level']

# Model training parameters
TRAIN_TEST_SPLIT = 0.8
RANDOM_STATE = 42
BATCH_SIZE = 32
EPOCHS = 50
LEARNING_RATE = 0.001

# Model types
MODEL_TYPES = {
    'focus_score': 'RandomForest',      # Time series data → keyboard focused
    'stress_level': 'GradientBoosting', # Multi-modal fusion
    'fatigue_level': 'SVM',             # Non-linear boundaries
    'energy_level': 'Ensemble'          # Ensemble of others
}

# Minimum data samples required
MIN_SAMPLES = 100

# Feature scaling
SCALE_FEATURES = True
FEATURE_SCALER = 'StandardScaler'  # StandardScaler, MinMaxScaler, RobustScaler

# Cross validation
CV_FOLDS = 5

# Performance targets
PERFORMANCE_TARGETS = {
    'focus_score': {'mae': 10.0, 'rmse': 12.0},
    'stress_level': {'mae': 12.0, 'rmse': 15.0},
    'fatigue_level': {'mae': 15.0, 'rmse': 18.0},
    'energy_level': {'mae': 12.0, 'rmse': 15.0}
}
