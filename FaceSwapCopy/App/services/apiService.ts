import { supabase } from '../lib/supabase';
import { Job } from '../lib/types';

/**
 * API Service (SECURE VERSION)
 * 
 * SECURITY RULES:
 * ✅ Read operations from database (SELECT queries)
 * ✅ Edge Function invocations (server-side logic)
 * ❌ NO direct writes to jobs or profiles tables
 * ❌ NO credit deduction (handled by Edge Function)
 */

// ==================== EDGE FUNCTION CALLS ====================

/**
 * Create a new face swap job via Edge Function (SECURE)
 * This is the ONLY way to create jobs - it enforces server-side credit checks
 * 
 * @param inputVideoPath - Storage path to video (e.g., "user-id/videos/video.mp4")
 * @param inputPhotoPath - Storage path to photo (e.g., "user-id/photos/photo.jpg")
 * @param productId - Product ID from products table (default: "face-swap-basic")
 * @returns Promise with job_id or null
 * 
 * @example
 * const jobId = await createJobViaEdgeFunction(
 *   'user-123/videos/1731948372.mp4',
 *   'user-123/photos/1731948372.jpg',
 *   'face-swap-basic'
 * );
 */
export async function createJobViaEdgeFunction(
  inputVideoPath: string,
  inputPhotoPath: string,
  productId: string = 'face-swap-basic'
): Promise<string | null> {
  try {
    // Get current user's session token
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      console.error('❌ No active session for job creation');
      return null;
    }

    console.log('🚀 Calling create-job Edge Function...');
    
    // Call the Edge Function with JWT authentication
    const { data, error } = await supabase.functions.invoke('create-job', {
      body: {
        product_id: productId,
        input_video_url: inputVideoPath,
        input_photo_url: inputPhotoPath,
      },
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (error) {
      console.error('❌ Edge Function error:', error);
      return null;
    }

    console.log('✅ Job created via Edge Function:', data.job_id);
    return data.job_id;
  } catch (error) {
    console.error('❌ Unexpected error calling Edge Function:', error);
    return null;
  }
}

// ==================== READ-ONLY DATABASE QUERIES ====================

/**
 * Get user's credit balance (READ-ONLY)
 * @param userId - The user's ID
 * @returns Promise with credits number or 0 if error
 */
export async function getUserCredits(userId: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single();

    if (error || !data) {
      console.error('❌ Error fetching credits:', error);
      return 0;
    }

    return data.credits;
  } catch (error) {
    console.error('❌ Unexpected error in getUserCredits:', error);
    return 0;
  }
}

/**
 * Get a job by ID (READ-ONLY)
 * @param jobId - The job's ID
 * @returns Promise with job data or null
 */
export async function getJob(jobId: string): Promise<Job | null> {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('job_id', jobId)
      .single();

    if (error) {
      console.error('❌ Error fetching job:', error);
      return null;
    }

    return data as Job;
  } catch (error) {
    console.error('❌ Unexpected error in getJob:', error);
    return null;
  }
}

/**
 * Poll job status for ProcessingScreen (READ-ONLY)
 * @param jobId - The job's ID
 * @returns Promise with job status or null
 */
export async function pollJobStatus(jobId: string): Promise<{
  status: Job['status'];
  outputVideoUrl: string | null;
  errorMessage: string | null;
} | null> {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('status, output_video_url, error_message')
      .eq('job_id', jobId)
      .single();

    if (error) {
      console.error('❌ Error polling job status:', error);
      return null;
    }

    return {
      status: data.status,
      outputVideoUrl: data.output_video_url,
      errorMessage: data.error_message,
    };
  } catch (error) {
    console.error('❌ Unexpected error in pollJobStatus:', error);
    return null;
  }
}

/**
 * Get only completed jobs for a user (READ-ONLY)
 * Used in MyCreationsScreen
 * @param userId - The user's ID
 * @param limit - Optional limit (default: 50)
 * @returns Promise with array of completed jobs
 */
export async function getUserCompletedJobs(
  userId: string,
  limit: number = 50
): Promise<Job[]> {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('❌ Error fetching completed jobs:', error);
      return [];
    }

    return data as Job[];
  } catch (error) {
    console.error('❌ Unexpected error in getUserCompletedJobs:', error);
    return [];
  }
}

// ==================== REALTIME SUBSCRIPTIONS ====================

/**
 * Subscribe to job status changes (realtime, READ-ONLY)
 * @param jobId - The job ID to watch
 * @param callback - Function to call when job status changes
 * @returns Subscription object (call .unsubscribe() to cleanup)
 * 
 * @example
 * const subscription = subscribeToJobUpdates(jobId, (job) => {
 *   console.log('Job updated:', job.status);
 * });
 * // Later: subscription.unsubscribe();
 */
export function subscribeToJobUpdates(
  jobId: string,
  callback: (job: Job) => void
) {
  const subscription = supabase
    .channel(`job:${jobId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'jobs',
        filter: `job_id=eq.${jobId}`,
      },
      (payload) => {
        console.log('🔄 Job updated (realtime):', payload.new);
        callback(payload.new as Job);
      }
    )
    .subscribe();

  return subscription;
}

