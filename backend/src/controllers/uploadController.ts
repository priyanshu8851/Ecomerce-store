import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import multer from 'multer';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const artworkUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, callback) => { if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) { callback(new Error('Upload a PNG, JPG, or WebP image under 5 MB.')); return; } callback(null, true); } }).single('file');
export const saveArtwork = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) { res.status(422).json({ success: false, message: 'Choose an image to upload.' }); return; }
  const signatures: [string, (buffer: Buffer) => boolean][] = [['png', b => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))], ['jpg', b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff], ['webp', b => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP']];
  const match = signatures.find(([, validate]) => validate(file.buffer));
  if (!match) { res.status(422).json({ success: false, message: 'The file is not a valid PNG, JPG, or WebP image.' }); return; }
  const directory = join(process.cwd(), 'uploads'); await mkdir(directory, { recursive: true }); const name = `${randomUUID()}.${match[0]}`; await writeFile(join(directory, name), file.buffer, { flag: 'wx' });
  res.status(201).json({ success: true, data: { url: `/uploads/${name}`, originalName: file.originalname, size: file.size } });
});
