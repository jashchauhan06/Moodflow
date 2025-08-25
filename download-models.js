const https = require('https');
const fs = require('fs');
const path = require('path');

const models = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1'
];

const modelBaseUrl = 'https://github.com/justadudewhohacks/face-api.js/tree/master/weights';

const downloadFile = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, response => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', err => {
      fs.unlink(dest, () => reject(err));
    });
  });
};

const createModelsDir = () => {
  const modelsDir = path.join(__dirname, 'public', 'models');
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }
  return modelsDir;
};

const downloadModels = async () => {
  const modelsDir = createModelsDir();
  
  for (const model of models) {
    const url = `${modelBaseUrl}/${model}`;
    const dest = path.join(modelsDir, model);
    
    try {
      console.log(`Downloading ${model}...`);
      await downloadFile(url, dest);
      console.log(`Downloaded ${model}`);
    } catch (error) {
      console.error(`Error downloading ${model}:`, error);
    }
  }
};

downloadModels(); 