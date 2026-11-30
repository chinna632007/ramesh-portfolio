const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_PDF_TYPES = ['application/pdf'];
const ALLOWED_CERT_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_PDF_TYPES];

export const FILE_LIMITS = {
  imageMaxBytes: 10 * 1024 * 1024, // 10 MB input before compression
  pdfMaxBytes: 15 * 1024 * 1024, // 15 MB
  certMaxBytes: 12 * 1024 * 1024, // 12 MB
};

export function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(file) {
  if (!file) return { valid: false, error: 'Please select an image file.' };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported image format. Please choose a JPG, PNG, WebP, or GIF image.',
    };
  }
  if (file.size > FILE_LIMITS.imageMaxBytes) {
    return {
      valid: false,
      error: `Image is too large (${formatFileSize(file.size)}). Maximum allowed size is 10 MB.`,
    };
  }
  return { valid: true };
}

export function validatePdfFile(file) {
  if (!file) return { valid: false, error: 'Please select a PDF file.' };
  const isPdfType = ALLOWED_PDF_TYPES.includes(file.type) || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdfType) {
    return { valid: false, error: 'Only PDF (.pdf) files are supported for resumes.' };
  }
  if (file.size > FILE_LIMITS.pdfMaxBytes) {
    return {
      valid: false,
      error: `PDF file is too large (${formatFileSize(file.size)}). Maximum allowed size is 15 MB.`,
    };
  }
  return { valid: true };
}

export function validateCertificateFile(file) {
  if (!file) return { valid: false, error: 'Please select an image or PDF file.' };
  const isPdfName = file.name.toLowerCase().endsWith('.pdf');
  if (!ALLOWED_CERT_TYPES.includes(file.type) && !isPdfName) {
    return {
      valid: false,
      error: 'Unsupported format. Upload a JPG, PNG, WebP image or a PDF document.',
    };
  }
  if (file.size > FILE_LIMITS.certMaxBytes) {
    return {
      valid: false,
      error: `File is too large (${formatFileSize(file.size)}). Maximum allowed size is 12 MB.`,
    };
  }
  return { valid: true };
}

export function compressImageFile(file, { maxDimension = 1200, quality = 0.84 } = {}) {
  return new Promise((resolve) => {
    // Keep GIFs untouched to preserve potential animation
    if (file.type === 'image/gif') {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width <= maxDimension && height <= maxDimension && file.size < 350 * 1024) {
        resolve(file);
        return;
      }

      if (width > height && width > maxDimension) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else if (height > maxDimension) {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size < file.size) {
            resolve(blob);
          } else {
            resolve(file);
          }
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
