import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { config } from './config.js';
import { Settings } from './settings.js';
export const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 1 }, fileFilter(req, file, cb) {
  if (!['.glb', '.gltf'].includes(path.extname(file.originalname).toLowerCase())) return cb(new Error('Only .glb or .gltf files are accepted.'));
  cb(null, true);
} });
function validateModel(buffer, ext) {
  if (ext === '.glb') {
    if (buffer.length < 12 || buffer.toString('ascii', 0, 4) !== 'glTF' || buffer.readUInt32LE(4) !== 2 || buffer.readUInt32LE(8) !== buffer.length) throw new Error('Invalid GLB 2.0 header.');
    return;
  }
  let json;
  try { json = JSON.parse(buffer.toString('utf8')); } catch { throw new Error('Invalid glTF JSON.'); }
  if (json?.asset?.version !== '2.0') throw new Error('Only glTF 2.0 is supported.');
  // A single uploaded file cannot safely resolve external buffers or textures.
  for (const resource of [...(json.buffers || []), ...(json.images || [])]) {
    if (resource.uri && !resource.uri.startsWith('data:')) throw new Error('Use a self-contained glTF with embedded resources, or export as GLB.');
  }
}
router.post('/models', upload.single('model'), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'A model file is required.'
    });
  }

  const ext = path.extname(req.file.originalname).toLowerCase();

  try {
    validateModel(req.file.buffer, ext);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }

  try {
    await fs.mkdir(config.uploadDir, { recursive: true });

    const name = randomUUID() + ext;
    const filePath = path.join(config.uploadDir, name);

    await fs.writeFile(filePath, req.file.buffer, { flag: 'wx' });

    console.log('File saved:', filePath);
    console.log('File exists:', await fs.stat(filePath));

    const base = config.publicUrl.replace(/\/+$/, '');

    res.status(201).json({
      url: `${base}/uploads/${name}`,
      name: req.file.originalname
    });
  } catch (e) {
    next(e);
  }
});
router.post('/settings', async (req, res, next) => {
  const { background, wireframe, modelName, modelUrl } = req.body || {};
  if (typeof background !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(background) || typeof wireframe !== 'boolean') return res.status(400).json({ error: 'Valid hex background and boolean wireframe are required.' });
  try { res.status(201).json(await Settings.create({ background, wireframe, modelName, modelUrl })); } catch (e) { next(e); }
});
router.get('/settings', async (req, res, next) => {
  try { res.json(await Settings.find().sort({ timestamp: -1 }).limit(50).lean()); } catch (e) { next(e); }
});
