"""
Model Inference
Load trained models and make predictions on new sensor data
"""

import joblib
import numpy as np
from pathlib import Path
import json
import config
from preprocess import DataPreprocessor

class CognitiveStatePredictor:
    """Load models and predict cognitive states"""
    
    def __init__(self, model_dir=None):
        self.model_dir = Path(model_dir or config.MODEL_DIR)
        self.models = {}
        self.preprocessor = None
        self.load_models()
    
    def load_models(self):
        """Load all trained models"""
        try:
            # Load preprocessor
            preprocess_path = self.model_dir / 'preprocessor.pkl'
            self.preprocessor = joblib.load(preprocess_path)
            
            # Load target models
            self.models['focus_score'] = joblib.load(self.model_dir / 'focus_score_model.pkl')
            self.models['stress_level'] = joblib.load(self.model_dir / 'stress_level_model.pkl')
            self.models['fatigue_level'] = joblib.load(self.model_dir / 'fatigue_level_model.pkl')
            
            print("✅ All models loaded successfully")
            
        except FileNotFoundError as e:
            print(f"⚠️  Models not found: {e}")
            print("Please train models first using: python ml/train.py")
            self.models = None
    
    def predict(self, raw_sensor_data):
        """
        Predict cognitive state from raw sensor data
        
        Input: {
            "audio": {...},
            "facial": {...},
            "keyboard": {...}
        }
        
        Output: {
            "focus_score": 0-100,
            "stress_level": 0-100,
            "fatigue_level": 0-100,
            "energy_level": 0-100,
            "overall_score": 0-100,
            "classification": "focused|stressed|fatigued|calm|confused"
        }
        """
        
        if self.models is None:
            return self._fallback_prediction(raw_sensor_data)
        
        # Preprocess sensor data
        preprocessor = DataPreprocessor()
        features = preprocessor.preprocess_sample(raw_sensor_data)
        features = features.reshape(1, -1)
        
        # Scale features
        features_scaled = self.preprocessor.transform(features)
        
        # Make predictions
        focus_score = float(np.clip(self.models['focus_score'].predict(features_scaled)[0], 0, 100))
        stress_level = float(np.clip(self.models['stress_level'].predict(features_scaled)[0], 0, 100))
        fatigue_level = float(np.clip(self.models['fatigue_level'].predict(features_scaled)[0], 0, 100))
        energy_level = float(np.clip(100 - fatigue_level, 0, 100))  # Inverse of fatigue
        
        # Calculate overall score (40% focus + 35% low-stress + 25% energy)
        overall_score = (
            0.40 * focus_score +
            0.35 * (100 - stress_level) +
            0.25 * energy_level
        )
        
        # Classify cognitive state
        classification = self._classify_state(focus_score, stress_level, fatigue_level)
        
        return {
            'focus_score': round(focus_score, 2),
            'stress_level': round(stress_level, 2),
            'fatigue_level': round(fatigue_level, 2),
            'energy_level': round(energy_level, 2),
            'overall_score': round(overall_score, 2),
            'classification': classification,
            'confidence': 0.85,  # TODO: Calculate from model certainty
            'model_version': '1.0'
        }
    
    def _classify_state(self, focus, stress, fatigue):
        """Classify cognitive state based on scores"""
        
        if fatigue > 70:
            return 'fatigued'
        elif stress > 70:
            return 'stressed'
        elif focus > 75:
            return 'focused'
        elif stress < 30 and fatigue < 30:
            return 'calm'
        else:
            return 'confused'
    
    def _fallback_prediction(self, raw_sensor_data):
        """Fallback to rule-based prediction if models not available"""
        print("⚠️  Using fallback heuristic predictions")
        
        audio = raw_sensor_data.get('audio', {})
        facial = raw_sensor_data.get('facial', {})
        keyboard = raw_sensor_data.get('keyboard', {})
        
        # Rule-based scoring
        stress_level = min([
            audio.get('pitch_hz', 150) / 2,  # Higher pitch = more stress
            80 if audio.get('voice_tone') == 'stressed' else 20
        ])
        
        fatigue_level = min([
            90 if keyboard.get('pause_duration_sec', 0) > 30 else 20,
            80 if facial.get('expression') == 'tired' else 20
        ])
        
        focus_score = keyboard.get('accuracy_percent', 95) - 20
        energy_level = 100 - fatigue_level
        overall_score = (0.40 * focus_score + 0.35 * (100 - stress_level) + 0.25 * energy_level)
        
        return {
            'focus_score': round(focus_score, 2),
            'stress_level': round(stress_level, 2),
            'fatigue_level': round(fatigue_level, 2),
            'energy_level': round(energy_level, 2),
            'overall_score': round(overall_score, 2),
            'classification': self._classify_state(focus_score, stress_level, fatigue_level),
            'confidence': 0.6,
            'model_version': 'fallback'
        }


# Global predictor instance
_predictor = None

def get_predictor():
    """Get or create global predictor instance"""
    global _predictor
    if _predictor is None:
        _predictor = CognitiveStatePredictor()
    return _predictor

def predict_cognitive_state(raw_sensor_data):
    """Convenience function for predictions"""
    predictor = get_predictor()
    return predictor.predict(raw_sensor_data)


if __name__ == '__main__':
    # Test inference
    print("Testing ML inference...")
    
    test_data = {
        'audio': {
            'volume_db': 65.0,
            'pitch_hz': 155.0,
            'speech_rate_wpm': 120,
            'silence_percent': 15,
            'voice_tone': 'neutral',
            'confidence': 0.9
        },
        'facial': {
            'detected': True,
            'confidence': 0.95,
            'emotion_scores': {
                'angry': 0.05,
                'disgust': 0.02,
                'fear': 0.01,
                'happy': 0.1,
                'neutral': 0.7,
                'sad': 0.05,
                'surprised': 0.02
            }
        },
        'keyboard': {
            'typing_speed_wpm': 75,
            'accuracy_percent': 98,
            'error_rate': 0.02,
            'keys_per_minute': 300,
            'pause_duration_sec': 5,
            'activity_level': 0.85
        }
    }
    
    result = predict_cognitive_state(test_data)
    print(json.dumps(result, indent=2))
