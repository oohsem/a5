const maxInputBytes = 15 * 1024 * 1024;
const maxPhotoLength = 2_000_000;
const maxPhotoSide = 1200;

export const photoTypes = 'image/jpeg,image/png,image/webp';

export function validPhoto(value: unknown): value is string {
  return typeof value === 'string' && value.length <= maxPhotoLength
    && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

// Shrink the original before saving so phone photos take up less room in the journal.
export async function preparePhoto(file: File): Promise<string> {
  if (file.size > maxInputBytes || !photoTypes.split(',').includes(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP photo up to 15 MB.');
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxPhotoSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo processing is unavailable.');
    context.fillStyle = '#fffaf1';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL('image/jpeg', 0.82);
    if (!validPhoto(photo)) throw new Error('The processed photo could not be saved.');
    return photo;
  } finally {
    bitmap.close();
  }
}
