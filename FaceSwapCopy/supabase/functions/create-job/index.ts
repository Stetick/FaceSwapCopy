// Setup type definitions for built-in Supabase Runtime APIs
import "@supabase/functions-js/edge-runtime.d.ts"
// @ts-ignore - Module resolved via deno.json imports map
import { createClient } from '@supabase/supabase-js'
import { startAIGeneration } from '../_shared/ai_service.ts'

// @ts-ignore - Deno global is provided by Supabase Edge Functions runtime
declare const Deno: any

Deno.serve(async (req) => {
  try {
    // Step 1: Authenticate user from JWT
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const token = authHeader.replace('Bearer ', '')
    
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    
    const { data: { user }, error: authError } = await userClient.auth.getUser(token)
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Step 2: Parse request
    const { product_id, input_photo_url, input_video_url } = await req.json()
    
    if (!product_id || !input_photo_url || !input_video_url) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Step 3: Create admin client (SERVICE_ROLE_KEY)
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Step 4: Check Product Cost
    const { data: product, error: productError } = await adminClient
      .from('products')
      .select('credit_cost')
      .eq('product_id', product_id)
      .single()
    
    if (productError || !product) {
      console.error('Product error:', productError)
      return new Response(JSON.stringify({ error: 'Product not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Step 5: Atomic Transaction (RPC)
    // This prevents double-spending by locking the row during deduction
    const { data: transaction, error: txError } = await adminClient
      .rpc('deduct_credits', { 
        user_id: user.id, 
        amount: product.credit_cost 
      })

    if (txError) {
      console.error('Transaction RPC Error:', txError)
      return new Response(JSON.stringify({ error: 'Transaction failed' }), { status: 500 })
    }

    // Cast to any to avoid strict type checks
    const result = transaction as any;

    if (!result.success) {
       return new Response(JSON.stringify({ error: 'Insufficient credits' }), { 
        status: 402, 
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Helper to safely refund if anything fails below
    const safeRefund = async () => {
      try {
        await adminClient.rpc('deduct_credits', { 
          user_id: user.id, 
          amount: -product.credit_cost // Negative = Refund
        })
      } catch (refundError) {
        // CRITICAL LOG: This means the user lost money and didn't get it back.
        // You should set up log alerts for this message.
        console.error('CRITICAL: REFUND FAILED', refundError)
      }
    }

    // Step 6: Create job row
    const { data: job, error: jobError } = await adminClient
      .from('jobs')
      .insert({
        user_id: user.id,
        product_id,
        input_photo_url,
        input_video_url,
        status: 'pending'
      })
      .select('job_id')
      .single()
    
    if (jobError || !job) {
      console.error('Job creation error:', jobError)
      await safeRefund() // Refund user
      return new Response(JSON.stringify({ error: 'Failed to create job' }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Step 7: Generate signed URLs
    const { data: signedVideoData, error: videoSignError } = await adminClient.storage
      .from('media_uploads')
      .createSignedUrl(input_video_url, 600)
    
    const { data: signedPhotoData, error: photoSignError } = await adminClient.storage
      .from('media_uploads')
      .createSignedUrl(input_photo_url, 600)
    
    if (videoSignError || photoSignError || !signedVideoData || !signedPhotoData) {
      console.error('Signed URL error:', videoSignError || photoSignError)
      await safeRefund() // Refund user
      return new Response(JSON.stringify({ error: 'Failed to generate signed URLs' }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Step 8: Start AI processing
    try {
      // NOTE: This call is synchronous and waits for the video generation
      const outputUrl = await startAIGeneration({
        job_id: job.job_id,
        product_id,
        input_photo_url: signedPhotoData.signedUrl,
        input_video_url: signedVideoData.signedUrl
      }, adminClient) // Pass adminClient for storage upload
      
      // Update job to completed directly
      await adminClient
        .from('jobs')
        .update({ 
            status: 'completed', 
            output_video_url: outputUrl,
            completed_at: new Date().toISOString()
        })
        .eq('job_id', job.job_id)

      console.log(`Job ${job.job_id} completed successfully.`);

    } catch (aiError) {
      console.error('AI generation error:', aiError)
      
      await safeRefund() // Refund user
      
      await adminClient
        .from('jobs')
        .update({ status: 'failed', error_message: 'AI Service Error' })
        .eq('job_id', job.job_id)
    }
    
    return new Response(JSON.stringify({ job_id: job.job_id }), {
      headers: { 'Content-Type': 'application/json' }
    })
    
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
})