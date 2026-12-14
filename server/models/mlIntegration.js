/**
 * ML Model Integration for Node.js Backend
 * Bridges Python ML models to Express API
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

class MLPredictor {
  constructor() {
    this.mlDir = path.join(__dirname, '../ml');
    this.modelDir = path.join(this.mlDir, 'models/trained_models');
    this.isReady = false;
    this.usesFallback = false;
    this.modelsLoaded = false;
    
    // Start Python inference server
    this.initPythonServer();
  }

  initPythonServer() {
    /**
     * Initialize Python process for ML inference
     * Alternative: Use tf.js for pure JavaScript inference
     */
    
    try {
      // Check if models exist
      if (!fs.existsSync(path.join(this.modelDir, 'focus_score_model.pkl'))) {
        console.warn('⚠️  ML models not trained yet. Using fallback predictions.');
        console.warn('To train models: python server/ml/train.py');
        this.usesFallback = true;
        this.isReady = true;
      } else {
        this.modelsLoaded = true;
        this.isReady = true;
        console.log('✅ ML models loaded and ready');
      }
    } catch (err) {
      console.error('Error initializing ML predictor:', err);
      this.usesFallback = true;
      this.isReady = true;
    }
  }

  /**
   * Predict cognitive state from sensor data
   * @param {Object} sensorData - Raw sensor readings
   * @returns {Promise<Object>} Cognitive state prediction
   */
  async predict(sensorData) {
    if (!this.isReady) {
      return this._fallbackPredict(sensorData);
    }

    if (this.usesFallback || !this.modelsLoaded) {
      return this._fallbackPredict(sensorData);
    }

    // Use Python for better ML predictions
    return this._pythonPredict(sensorData);
  }

  /**
   * Call Python inference script
   */
  _pythonPredict(sensorData) {
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python', [
        path.join(this.mlDir, 'infer.py')
      ]);

      let outputData = '';

      pythonProcess.stdout.on('data', (data) => {
        outputData += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        console.error('Python error:', data.toString());
      });

      pythonProcess.on('close', (code) => {
        try {
          // Parse JSON output from Python script
          const predictions = JSON.parse(outputData);
          resolve(predictions);
        } catch (err) {
          console.warn('Failed to parse ML predictions, using fallback');
          resolve(this._fallbackPredict(sensorData));
        }
      });

      // Send sensor data to Python stdin
      pythonProcess.stdin.write(JSON.stringify(sensorData));
      pythonProcess.stdin.end();
    });
  }

  /**
   * Fallback rule-based predictions (when models not available)
   */
  _fallbackPredict(sensorData) {
    const audio = sensorData.audio || {};
    const facial = sensorData.facial || {};
    const keyboard = sensorData.keyboard || {};

    // Rule-based scoring
    let stressLevel = Math.min(
      (audio.pitch_hz || 150) / 2,
      audio.voice_tone === 'stressed' ? 80 : 20
    );

    let fatigueLevel = Math.min(
      (keyboard.pause_duration_sec || 0) > 30 ? 80 : 20,
      facial.expression === 'tired' ? 75 : 20
    );

    let focusScore = (keyboard.accuracy_percent || 95) - 20;
    let energyLevel = 100 - fatigueLevel;

    // Overall score weighted average
    let overallScore =
      0.4 * focusScore + 0.35 * (100 - stressLevel) + 0.25 * energyLevel;

    // Clamp values to 0-100
    focusScore = Math.max(0, Math.min(100, focusScore));
    stressLevel = Math.max(0, Math.min(100, stressLevel));
    fatigueLevel = Math.max(0, Math.min(100, fatigueLevel));
    energyLevel = Math.max(0, Math.min(100, energyLevel));
    overallScore = Math.max(0, Math.min(100, overallScore));

    return {
      focus_score: parseFloat(focusScore.toFixed(2)),
      stress_level: parseFloat(stressLevel.toFixed(2)),
      fatigue_level: parseFloat(fatigueLevel.toFixed(2)),
      energy_level: parseFloat(energyLevel.toFixed(2)),
      overall_score: parseFloat(overallScore.toFixed(2)),
      classification: this._classifyState(focusScore, stressLevel, fatigueLevel),
      confidence: 0.6,
      model_version: 'fallback-heuristic'
    };
  }

  /**
   * Classify cognitive state
   */
  _classifyState(focus, stress, fatigue) {
    if (fatigue > 70) return 'fatigued';
    if (stress > 70) return 'stressed';
    if (focus > 75) return 'focused';
    if (stress < 30 && fatigue < 30) return 'calm';
    return 'confused';
  }

  /**
   * Get model status
   */
  getStatus() {
    return {
      ready: this.isReady,
      models_loaded: this.modelsLoaded,
      using_fallback: this.usesFallback,
      model_version: this.modelsLoaded ? '1.0-trained' : '0.0-fallback'
    };
  }
}

// Create global ML predictor instance
const mlPredictor = new MLPredictor();

/**
 * Middleware to add ML predictions to cognitive session data
 */
async function addMLPredictions(req, res, next) {
  try {
    // If there's raw sensor data, predict cognitive state
    if (req.body.sensorData) {
      const prediction = await mlPredictor.predict(req.body.sensorData);
      req.mlPrediction = prediction;
    }
    next();
  } catch (err) {
    console.error('Error in ML middleware:', err);
    next(); // Continue without ML predictions on error
  }
}

module.exports = {
  mlPredictor,
  addMLPredictions
};
