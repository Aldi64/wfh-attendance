import { BadRequestException } from '@nestjs/common';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const UPLOAD_ROOT = join(process.cwd(), 'uploads');
export const PHOTO_DIR = join(UPLOAD_ROOT, 'attendance');
mkdirSync(PHOTO_DIR, { recursive: true });

const EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const photoUpload = {
  storage: multer.diskStorage({
    destination: PHOTO_DIR,
    filename: (_req, file, cb) =>
      cb(null, `${randomUUID()}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (
    _req: unknown,
    file: { mimetype: string },
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) =>
    EXT[file.mimetype]
      ? cb(null, true)
      : cb(
          new BadRequestException('Only JPG, PNG or WEBP images are allowed'),
          false,
        ),
};
