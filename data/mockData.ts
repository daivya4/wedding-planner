
import { Photo } from '../types';

// Mock photos for fallback when Google Drive API is not configured
export const MOCK_PHOTOS: Photo[] = Array.from({ length: 12 }, (_, i) => ({
  id: `mock_photo_${i + 1}`,
  name: `Wedding Photo ${i + 1}`,
  thumbnailLink: `https://picsum.photos/seed/wedding${i + 1}/400/400`,
  webContentLink: `https://picsum.photos/seed/wedding${i + 1}/1024/768`,
  alt: `Wedding gallery photo ${i + 1}`,
}));
