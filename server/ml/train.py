"""
ML Model Training Script
Trains models for cognitive state prediction
"""

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.svm import SVR
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
from pathlib import Path
import json
from tqdm import tqdm

import config
from preprocess import DataPreprocessor, create_synthetic_dataset

class CognitiveStateModelTrainer:
    """Train models for focus, stress, fatigue, and energy prediction"""
    
    def __init__(self):
        self.models = {}
        self.preprocessor = DataPreprocessor(scaler_type=config.FEATURE_SCALER)
        self.results = {}
    
    def train_focus_model(self, X_train, y_train, X_test, y_test):
        """Train Random Forest for focus score prediction"""
        print("\n🧠 Training Focus Model (Random Forest)...")
        
        model = RandomForestRegressor(
            n_estimators=100,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=config.RANDOM_STATE,
            n_jobs=-1
        )
        
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred_train = model.predict(X_train)
        y_pred_test = model.predict(X_test)
        
        metrics = self._evaluate(y_train, y_pred_train, y_test, y_pred_test, 'focus_score', model)
        
        self.models['focus_score'] = model
        self.results['focus_score'] = metrics
        
        return model, metrics
    
    def train_stress_model(self, X_train, y_train, X_test, y_test):
        """Train Gradient Boosting for stress level prediction"""
        print("\n😰 Training Stress Model (Gradient Boosting)...")
        
        model = GradientBoostingRegressor(
            n_estimators=100,
            learning_rate=0.1,
            max_depth=5,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=config.RANDOM_STATE,
            subsample=0.8
        )
        
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred_train = model.predict(X_train)
        y_pred_test = model.predict(X_test)
        
        metrics = self._evaluate(y_train, y_pred_train, y_test, y_pred_test, 'stress_level', model)
        
        self.models['stress_level'] = model
        self.results['stress_level'] = metrics
        
        return model, metrics
    
    def train_fatigue_model(self, X_train, y_train, X_test, y_test):
        """Train SVM for fatigue level prediction"""
        print("\n😴 Training Fatigue Model (SVM)...")
        
        model = SVR(
            kernel='rbf',
            C=100,
            gamma='scale',
            epsilon=0.1
        )
        
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred_train = model.predict(X_train)
        y_pred_test = model.predict(X_test)
        
        metrics = self._evaluate(y_train, y_pred_train, y_test, y_pred_test, 'fatigue_level', model)
        
        self.models['fatigue_level'] = model
        self.results['fatigue_level'] = metrics
        
        return model, metrics
    
    def train_energy_model(self, X_train, y_train, X_test, y_test):
        """Energy = Inverse of Fatigue"""
        print("\n⚡ Training Energy Model (Ensemble)...")
        
        # Use fatigue model and invert
        fatigue_pred_train = self.models['fatigue_level'].predict(X_train)
        fatigue_pred_test = self.models['fatigue_level'].predict(X_test)
        
        # Energy = 100 - Fatigue
        y_pred_train = 100 - fatigue_pred_train
        y_pred_test = 100 - fatigue_pred_test
        
        # Clip to 0-100 range
        y_pred_train = np.clip(y_pred_train, 0, 100)
        y_pred_test = np.clip(y_pred_test, 0, 100)
        
        metrics = self._evaluate(y_train, y_pred_train, y_test, y_pred_test, 'energy_level', None)
        
        self.models['energy_level'] = self.models['fatigue_level']  # Same model, inverted output
        self.results['energy_level'] = metrics
        
        return self.models['fatigue_level'], metrics
    
    def _evaluate(self, y_train, y_pred_train, y_test, y_pred_test, target_name, model):
        """Calculate and print evaluation metrics"""
        mae_train = mean_absolute_error(y_train, y_pred_train)
        mae_test = mean_absolute_error(y_test, y_pred_test)
        
        rmse_train = np.sqrt(mean_squared_error(y_train, y_pred_train))
        rmse_test = np.sqrt(mean_squared_error(y_test, y_pred_test))
        
        r2_train = r2_score(y_train, y_pred_train)
        r2_test = r2_score(y_test, y_pred_test)
        
        target = config.PERFORMANCE_TARGETS.get(target_name, {})
        mae_goal = target.get('mae', 999)
        rmse_goal = target.get('rmse', 999)
        
        print(f"  Train - MAE: {mae_train:.2f}, RMSE: {rmse_train:.2f}, R²: {r2_train:.3f}")
        print(f"  Test  - MAE: {mae_test:.2f}, RMSE: {rmse_test:.2f}, R²: {r2_test:.3f}")
        print(f"  Goal  - MAE: {mae_goal:.2f}, RMSE: {rmse_goal:.2f}")
        print(f"  Status: {'✅ PASSED' if mae_test <= mae_goal and rmse_test <= rmse_goal else '⚠️ NEEDS IMPROVEMENT'}")
        
        return {
            'mae_train': float(mae_train),
            'mae_test': float(mae_test),
            'rmse_train': float(rmse_train),
            'rmse_test': float(rmse_test),
            'r2_train': float(r2_train),
            'r2_test': float(r2_test),
            'goal_mae': float(mae_goal),
            'goal_rmse': float(rmse_goal)
        }
    
    def train_all_models(self, X, y):
        """Train all models with the provided data"""
        print("\n" + "="*60)
        print("🤖 TRAINING COGNITIVE STATE MODELS")
        print("="*60)
        
        # Fit preprocessor and scale data
        print("\n📊 Preprocessing data...")
        self.preprocessor.fit(X)
        X_scaled = self.preprocessor.transform(X)
        
        # Split data
        X_train, X_test, y_train_dict, y_test_dict = {}, {}, {}, {}
        
        for target in config.TARGETS:
            X_tr, X_te, y_tr, y_te = train_test_split(
                X_scaled, y[target],
                test_size=1-config.TRAIN_TEST_SPLIT,
                random_state=config.RANDOM_STATE
            )
            y_train_dict[target] = y_tr
            y_test_dict[target] = y_te
        
        X_train = X_tr  # Same for all targets
        X_test = X_te
        
        print(f"Train set size: {len(X_train)}")
        print(f"Test set size: {len(X_test)}")
        
        # Train models
        self.train_focus_model(X_train, y_train_dict['focus_score'], X_test, y_test_dict['focus_score'])
        self.train_stress_model(X_train, y_train_dict['stress_level'], X_test, y_test_dict['stress_level'])
        self.train_fatigue_model(X_train, y_train_dict['fatigue_level'], X_test, y_test_dict['fatigue_level'])
        self.train_energy_model(X_train, y_train_dict['energy_level'], X_test, y_test_dict['energy_level'])
        
        return self.models, self.results
    
    def save_models(self):
        """Save trained models to disk"""
        print("\n💾 Saving models...")
        model_dir = Path(config.MODEL_DIR)
        model_dir.mkdir(parents=True, exist_ok=True)
        
        for target, model in self.models.items():
            if model is not None:
                path = model_dir / f'{target}_model.pkl'
                joblib.dump(model, path)
                print(f"  ✅ {path}")
        
        # Save preprocessor
        preprocess_path = model_dir / 'preprocessor.pkl'
        self.preprocessor.save_preprocessor(preprocess_path)
        
        # Save results
        results_path = model_dir / 'training_results.json'
        with open(results_path, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"\n📊 Training results saved to {results_path}")


def main():
    """Main training pipeline"""
    
    # Create synthetic dataset (replace with real Kaggle data later)
    print("📚 Creating training dataset...")
    X, y = create_synthetic_dataset(n_samples=1000)
    
    # Train models
    trainer = CognitiveStateModelTrainer()
    models, results = trainer.train_all_models(X, y)
    
    # Save models
    trainer.save_models()
    
    print("\n" + "="*60)
    print("✅ TRAINING COMPLETE!")
    print("="*60)
    print("\nModels ready for deployment in backend.")
    print("Use ml/models/trained_models/ for inference.")


if __name__ == '__main__':
    main()
