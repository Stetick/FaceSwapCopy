import { supabase } from './supabase';
import { getInfoAsync, readAsStringAsync } from 'expo-file-system/legacy';
import { CONFIG } from '../constants/config';

export async function uploadFile(
  uri: string,
  userId: string,
  type: 'photo' | 'video'
): Promise<string> {
  try {
    // Check file exists
    const fileInfo = await getInfoAsync(uri);
    if (!fileInfo.exists) {
      throw new Error('File not found');
    }
    
    // Check file size
    const sizeMB = (fileInfo.size || 0) / (1024 * 1024);
    const maxSize = type === 'video' ? CONFIG.MAX_VIDEO_SIZE_MB : CONFIG.MAX_PHOTO_SIZE_MB;
    
    if (sizeMB > maxSize) {
      throw new Error(`File too large. Maximum size is ${maxSize}MB`);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const extension = uri.split('.').pop();
    const folder = type === 'photo' ? 'photos' : 'videos';
    const filePath = `${userId}/${folder}/${timestamp}.${extension}`;

    // Read file as base64
    const base64 = await readAsStringAsync(uri, {
      encoding: 'base64',
    });

    // Convert to Uint8Array
    const arrayBuffer = Uint8Array.from(atob(base64), c => c.charCodeAt(0));

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('media_uploads')
      .upload(filePath, arrayBuffer, {
        contentType: type === 'video' ? 'video/mp4' : 'image/jpeg',
        upsert: false,
      });

    if (error) throw error;

    return filePath; // Return path, not URL
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

