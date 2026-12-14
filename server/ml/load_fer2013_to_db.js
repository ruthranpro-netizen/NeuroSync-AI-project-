const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { dbRun } = require('../config/database');

// Path to FER2013 csv
const DATASET_PATH = path.join(__dirname, 'datasets', 'fer2013', 'fer2013.csv');

// Create table if not exists
const createTable = async () => {
  await dbRun(`
    CREATE TABLE IF NOT EXISTS fer2013 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emotion INTEGER,
      emotion_label TEXT,
      pixels TEXT,
      usage TEXT
    );
  `);
  console.log('✅ Created fer2013 table');
};

const emotionMap = {
  0: 'angry',
  1: 'disgust',
  2: 'fear',
  3: 'happy',
  4: 'neutral',
  5: 'sad',
  6: 'surprise',
};

const insertRow = async (row) => {
  const [emotion, pixels, usage] = [parseInt(row.emotion, 10), row.pixels, row.usage];
  const label = emotionMap[emotion] || 'unknown';

  await dbRun(
    'INSERT INTO fer2013 (emotion, emotion_label, pixels, usage) VALUES (?, ?, ?, ?)',
    [emotion, label, pixels, usage]
  );
};

const loadDataset = async () => {
  if (!fs.existsSync(DATASET_PATH)) {
    console.error(`Dataset not found at ${DATASET_PATH}`);
    console.error('Download FER2013 at https://www.kaggle.com/datasets/msambare/fer2013 and place it there.');
    process.exit(1);
  }

  await createTable();

  let count = 0;
  const reader = fs
    .createReadStream(DATASET_PATH)
    .pipe(csv())
    .on('data', async (row) => {
      reader.pause();
      try {
        await insertRow(row);
        count += 1;
      } catch (err) {
        console.error('Insert error:', err);
      }
      reader.resume();
    })
    .on('end', () => {
      console.log(`✅ Loaded ${count} rows into fer2013 table`);
      process.exit(0);
    })
    .on('error', (err) => {
      console.error('CSV read error:', err);
      process.exit(1);
    });
};

loadDataset().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
