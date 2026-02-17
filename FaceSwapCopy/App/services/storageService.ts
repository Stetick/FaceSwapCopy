import { supabase } from '../lib/supabase';

/**
 * Storage Service
 * Handles all Supabase Storage file upload operations
 */

/**
 * Upload video to Supabase Storage
 * @param videoUri - Local file URI from expo-image-picker
 * @param userId - User ID for organizing storage
 * @returns Promise with storage path or null
 * 
 * @example
 * const path = await uploadVideo('file:///path/to/video.mp4', 'user-123');
 * // Returns: 'user-123/videos/1731948372.mp4'
 */
export async function uploadVideo(
  videoUri: string,
  userId: string
): Promise<string | null> {
  try {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const fileName = `${timestamp}.mp4`;
    const filePath = `${userId}/videos/${fileName}`;
    
    console.log('📤 Uploading video:', filePath);
    
    // Convert local URI to blob for upload
    const response = await fetch(videoUri);
    const blob = await response.blob();
    
    // Upload to Supabase Storage
    const { error } = await supabase.storage
      .from('media_uploads')
      .upload(filePath, blob, {
        contentType: 'video/mp4',
        upsert: false,
      });
    
    if (error) {
      console.error('❌ Video upload error:', error);
      return null;
    }
    
    console.log('✅ Video uploaded successfully:', filePath);
    return filePath;
  } catch (error) {
    console.error('❌ Unexpected error in uploadVideo:', error);
    return null;
  }
}

/**
 * Upload photo to Supabase Storage
 * @param photoUri - Local file URI from expo-image-picker
 * @param userId - User ID for organizing storage
 * @returns Promise with storage path or null
 * 
 * @example
 * const path = await uploadPhoto('file:///path/to/photo.jpg', 'user-123');
 * // Returns: 'user-123/photos/1731948372.jpg'
 */
export async function uploadPhoto(
  photoUri: string,
  userId: string
): Promise<string | null> {
  try {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const fileName = `${timestamp}.jpg`;
    const filePath = `${userId}/photos/${fileName}`;
    
    console.log('📤 Uploading photo:', filePath);
    
    // Convert local URI to blob for upload
    const response = await fetch(photoUri);
    const blob = await response.blob();
    
    // Upload to Supabase Storage
    const { error } = await supabase.storage
      .from('media_uploads')
      .upload(filePath, blob, {
        contentType: 'image/jpeg',
        upsert: false,
      });
    
    if (error) {
      console.error('❌ Photo upload error:', error);
      return null;
    }
    
    console.log('✅ Photo uploaded successfully:', filePath);
    return filePath;
  } catch (error) {
    console.error('❌ Unexpected error in uploadPhoto:', error);
    return null;
  }
}

/**
 * Delete a file from Supabase Storage (optional cleanup)
 * @param filePath - Storage path to delete
 * @returns Promise with success boolean
 */
export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from('media_uploads')
      .remove([filePath]);
    
    if (error) {
      console.error('❌ File deletion error:', error);
      return false;
    }
    
    console.log('✅ File deleted:', filePath);
    return true;
  } catch (error) {
    console.error('❌ Unexpected error in deleteFile:', error);
    return false;
  }
}

