import { del, put } from '@vercel/blob';
import { getConfig } from './config.js';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024;

function matchesFileSignature(buffer, mimeType) {
  if (mimeType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }
  if (mimeType === 'image/gif') {
    return ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6));
  }
  return mimeType === 'application/pdf' && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export function validateAssetUpload(buffer, mimeType) {
  if (!mimeType || !ALLOWED_MIME_TYPES.includes(mimeType)) {
    return {
      valid: false,
      error: `Invalid file type "${mimeType}". Only JPG, PNG, WebP, GIF images and PDF documents are allowed.`,
    };
  }

  if (!buffer || buffer.length === 0) {
    return { valid: false, error: 'No file data received.' };
  }

  if (buffer.length > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: 'Files must be 3 MB or smaller.' };
  }

  if (!matchesFileSignature(buffer, mimeType)) {
    return { valid: false, error: 'File contents do not match the declared file type.' };
  }

  return { valid: true };
}

export async function uploadMediaAsset({ buffer, mimeType, filename }) {
  const validation = validateAssetUpload(buffer, mimeType);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const config = getConfig();
  if (!config.blobToken) {
    const error = new Error('BLOB_READ_WRITE_TOKEN is not configured. Upload was not saved.');
    error.code = 'STORAGE_NOT_CONFIGURED';
    throw error;
  }

  const isPdf = mimeType === 'application/pdf';
  const folder = isPdf ? 'documents' : 'images';
  const cleanFilename = String(filename || 'asset')
    .split(/[\\/]/)
    .pop()
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .slice(0, 120);
  const blob = await put(
    `${folder}/${Date.now()}-${cleanFilename || 'asset'}`,
    buffer,
    {
      access: 'public',
      token: config.blobToken,
      contentType: mimeType,
    }
  );

  return { url: blob.url, storage: 'vercel-blob' };
}

export async function deleteMediaAsset(url) {
  if (!url) return;

  const config = getConfig();
  if (!config.blobToken) {
    const error = new Error('BLOB_READ_WRITE_TOKEN is not configured. Asset was not deleted.');
    error.code = 'STORAGE_NOT_CONFIGURED';
    throw error;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error('Invalid stored asset URL.');
  }

  if (
    parsedUrl.protocol !== 'https:' ||
    !parsedUrl.hostname.endsWith('.blob.vercel-storage.com') ||
    !/^\/(?:images|documents|avatars|resumes)\/[^/]+$/.test(parsedUrl.pathname)
  ) {
    throw new Error('Asset URL is not a managed portfolio upload.');
  }

  await del(parsedUrl.toString(), { token: config.blobToken });
}
