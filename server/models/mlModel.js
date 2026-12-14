/**
 * ML Model Inference Engine
 * Uses trained Python models to predict cognitive states
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { dbRun, dbGet } = require('../config/database');

class MLModelEngine {
  constructor() {
    this.modelsDir = path.join(__dirname, '../ml/models/trained_models');
    this.pythonScript = path.join(__dirname, '../ml/inference.py');
    this.modelsLoaded = false;
    this.models = {
      focus_score: null,
      stress_level: null,
      fatigue_level: null,
      energy_level: null
    };
  }

  /**
   * Predict cognitive metrics from sensor data
   * @param {Object} sensorData - Raw sensor readings {audio, facial, keyboard}
   * @returns {Promise<Object>} Predicted scores {focus_score, stress_level, fatigue_level, energy_level}
   */
  async predict(sensorData) {
    try {
      // Validate input data
      if (!this._isValidSensorData(sensorData)) {
        throw new Error('Invalid sensor data format');
      }

      // Call Python inference script
      const predictions = await this._callPythonInference(sensorData);

      return {
        focus_score: Math.round(predictions.focus_score),
        stress_level: Math.round(predictions.stress_level),
        fatigue_level: Math.round(predictions.fatigue_level),
        energy_level: Math.round(predictions.energy_level),
        overall_score: Math.round(
          predictions.focus_score * 0.4 +
          (100 - predictions.stress_level) * 0.35 +
          predictions.energy_level * 0.25
        ),
        timestamp: new Date().toISOString(),
        model_version: '1.0'
      };
    } catch (err) {
      console.error('ML prediction error:', err);
      // Fallback to heuristic calculation
      return this._heuristicFallback(sensorData);
    }
  }

  /**
   * Check if trained models exist and are valid
   */
  checkModelsReady() {
    const requiredModels = ['focus_score_model.pkl', 'stress_level_model.pkl', 'fatigue_level_model.pkl'];
    
    for (const model of requiredModels) {
      const modelPath = path.join(this.modelsDir, model);
      if (!fs.existsSync(modelPath)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Validate sensor data structure
   */
  _isValidSensorData(data) {
    if (!data.audio || !data.facial || !data.keyboard) {
      return false;
    }

    // Check required audio fields
    const audioRequired = ['volume_db', 'pitch_hz', 'speech_rate_wpm', 'voice_tone', 'confidence'];
    if (!audioRequired.every(field => field in data.audio)) {
      return false;
    }

    // Check required facial fields
    const facialRequired = ['detected', 'confidence', 'emotion_scores'];
    if (!facialRequired.every(field => field in data.facial)) {
      return false;
    }

    // Check required keyboard fields
    const keyboardRequired = ['typing_speed_wpm', 'accuracy_percent', 'error_rate', 'activity_level'];
    if (!keyboardRequired.every(field => field in data.keyboard)) {
      return false;
    }

    return true;
  }

  /**
   * Call Python inference script via child process
   */
  async _callPythonInference(sensorData) {
    return new Promise((resolve, reject) => {
      const python = spawn('python', [this.pythonScript]);

      let output = '';
      let errorOutput = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      python.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Python inference failed: ${errorOutput}`));
          return;
        }

        try {
          const predictions = JSON.parse(output);
          resolve(predictions);
        } catch (err) {
          reject(new Error(`Failed to parse ML predictions: ${err.message}`));
        }
      });

      // Send sensor data to Python script via stdin
      python.stdin.write(JSON.stringify(sensorData));
      python.stdin.end();
    });
  }

  /**
   * Fallback heuristic calculation when ML models are unavailable
   */
  _heuristicFallback(sensorData) {
    const { audio, facial, keyboard } = sensorData;

    // Focus Score (70% keyboard, 30% facial)
    const keyboardFocus = Math.min(100, keyboard.accuracy_percent + (keyboard.activity_level * 20));
    const facialFocus = facial.detected ? 70 : 40;
    const focusScore = keyboardFocus * 0.7 + facialFocus * 0.3;

    // Stress Level (50% audio, 30% facial, 20% keyboard)
    const audioStress = audio.pitch_hz > 200 && audio.speech_rate_wpm > 150 ? 70 : 40;
    const emotionStress = facial.emotion_scores?.angry ? facial.emotion_scores.angry * 100 : 20;
    const keyboardStress = keyboard.error_rate > 0.05 ? 60 : 30;
    const stressLevel = audioStress * 0.5 + emotionStress * 0.3 + keyboardStress * 0.2;

    // Fatigue Level (40% keyboard, 40% facial, 20% audio)
    const keyboardFatigue = keyboard.pause_duration_sec > 30 ? 70 : 30;
    const facialFatigue = facial.emotion_scores?.sad ? facial.emotion_scores.sad * 80 : 25;
    const audioFatigue = audio.speech_rate_wpm < 80 ? 60 : 30;
    const fatigueLevel = keyboardFatigue * 0.4 + facialFatigue * 0.4 + audioFatigue * 0.2;

    const energyLevel = 100 - fatigueLevel;

    return {
      focus_score: Math.round(Math.max(0, Math.min(100, focusScore))),
      stress_level: Math.round(Math.max(0, Math.min(100, stressLevel))),
      fatigue_level: Math.round(Math.max(0, Math.min(100, fatigueLevel))),
      energy_level: Math.round(Math.max(0, Math.min(100, energyLevel))),
      overall_score: Math.round(
        focusScore * 0.4 +
        (100 - stressLevel) * 0.35 +
        energyLevel * 0.25
      ),
      timestamp: new Date().toISOString(),
      model_version: 'heuristic-fallback',
      note: 'Using heuristic calculation - ML models not available'
    };
  }

  /**
   * Save prediction to database for training data collection
   */
  async savePrediction(userId, prediction, sensorData) {
    try {
      await dbRun(
        `INSERT INTO cognitive_predictions 
         (user_id, focus_score, stress_level, fatigue_level, energy_level, overall_score, sensor_data, model_version, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          prediction.focus_score,
          prediction.stress_level,
          prediction.fatigue_level,
          prediction.energy_level,
          prediction.overall_score,
          JSON.stringify(sensorData),
          prediction.model_version,
          new Date().toISOString()
        ]
      );
    } catch (err) {
      console.error('Error saving prediction:', err);
    }
  }

  /**
   * Get model performance metrics
   */
  getModelMetrics() {
    const resultsPath = path.join(this.modelsDir, 'training_results.json');
    
    try {
      if (fs.existsSync(resultsPath)) {
        const results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
        return results;
      }
    } catch (err) {
      console.error('Error reading model metrics:', err);
    }

    return null;
  }

  /**
   * Check if models are trained and ready
   */
  getStatus() {
    return {
      models_available: this.checkModelsReady(),
      models_trained: this.checkModelsReady(),
      metrics_available: !!this.getModelMetrics(),
      fallback_active: !this.checkModelsReady(),
      status: this.checkModelsReady() ? 'ready' : 'training_needed'
    };
  }
}

module.exports = new MLModelEngine();
