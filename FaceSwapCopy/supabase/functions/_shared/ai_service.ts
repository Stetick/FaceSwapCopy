// This is the Abstraction Layer (ai_service.ts)
// It keeps the core business logic (create-job) decoupled from the specific AI provider (Segmind).

// @ts-ignore
import { SupabaseClient } from '@supabase/supabase-js'

export interface JobPayload {
    product_id: string;
    input_photo_url: string;
    input_video_url: string;
    job_id: string;
  }
  
  /**
   * Triggers the external AI service (Segmind) to start processing a job.
   * Handles the API call, receives the binary video, uploads it to Supabase, 
   * and returns the final public URL.
   * 
   * @param jobDetails Contains the database job ID and the input file URLs (signed URLs).
   * @param adminClient Supabase admin client for uploading the result.
   */
  export async function startAIGeneration(
    jobDetails: JobPayload,
    adminClient: SupabaseClient
  ): Promise<string> {
    console.log(`🚀 Starting Segmind AI Generation for job: ${jobDetails.job_id}`);
    
    // 1. Get API Key
    // @ts-ignore
    const SEGMIND_API_KEY = Deno.env.get('SEGMIND_API_KEY');
    if (!SEGMIND_API_KEY) {
        throw new Error("Configuration Error: Missing SEGMIND_API_KEY");
    }

    // 2. Prepare API Request
    const url = "https://api.segmind.com/v1/ai-face-swap-lts";
    const body = {
        source_image: jobDetails.input_photo_url,
        target: jobDetails.input_video_url,
        pixel_boost: "384x384",
        face_selector_mode: "reference",
        base64: false // We want the binary video file back
    };

    console.log("📡 Calling Segmind API...");
    
    // 3. Call Segmind API
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "x-api-key": SEGMIND_API_KEY,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Segmind API Error (${response.status}):`, errorText);
        throw new Error(`Segmind API Failed: ${errorText}`);
    }

    // 4. Handle Binary Response (Video Blob)
    const videoBlob = await response.blob();
    console.log(`✅ AI Generation complete. Received video blob: ${videoBlob.size} bytes`);

    // 5. Upload to Supabase Storage
    const fileName = `outputs/${jobDetails.job_id}_swap.mp4`;
    console.log(`📤 Uploading to Storage: ${fileName}`);

    const { error: uploadError } = await adminClient.storage
        .from('media_uploads')
        .upload(fileName, videoBlob, {
            contentType: 'video/mp4',
            upsert: true
        });

    if (uploadError) {
        console.error("❌ Storage Upload Error:", uploadError);
        throw new Error(`Failed to upload generated video: ${uploadError.message}`);
    }

    // 6. Get Public URL
    const { data: { publicUrl } } = adminClient.storage
        .from('media_uploads')
        .getPublicUrl(fileName);
    
    console.log(`🎉 Final Video URL: ${publicUrl}`);
    return publicUrl;
  }
