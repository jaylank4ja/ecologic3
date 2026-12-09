export interface UploadedPhoto {
  id: string;
  name: string;
  dataUrl: string;
}

function compressImageDataUrl(rawDataUrl: string, maxDimension = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function readPhotoFile(file: File): Promise<UploadedPhoto> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : '';
      if (!rawResult) {
        reject(new Error('Unable to read image file.'));
        return;
      }
      const dataUrl =
        file.type === 'image/svg+xml'
          ? rawResult
          : await compressImageDataUrl(rawResult);
      resolve({
        id: `photo-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        name: file.name,
        dataUrl
      });
    };
    reader.onerror = () => reject(new Error('Failed to load selected image.'));
    reader.readAsDataURL(file);
  });
}

export async function processJobPhotoFiles(files: FileList | File[]): Promise<UploadedPhoto[]> {
  const imageFiles = Array.from(files).filter((file) => file.type.startsWith('image/'));
  return Promise.all(imageFiles.map((file) => readPhotoFile(file)));
}
