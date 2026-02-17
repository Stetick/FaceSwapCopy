// Setup type definitions for built-in Supabase Runtime APIs
import "@supabase/functions-js/edge-runtime.d.ts"
// @ts-ignore - Module resolved via deno.json imports map
import { createClient } from '@supabase/supabase-js'

// @ts-ignore - Deno global is provided by Supabase Edge Functions runtime
declare const Deno: any

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url)
    const job_id = url.searchParams.get('job_id')
    
    if (!job_id) {
      return new Response('Missing job_id', { status: 400 })
    }
    
    // CRITICAL: Validate webhook signature
    const signature = req.headers.get('X-Replicate-Signature') || req.headers.get('X-Segmind-Signature')
    const webhookSecret = Deno.env.get('WEBHOOK_SECRET')
    
    if (!signature || !webhookSecret) {
      console.error('Missing signature or secret')
      return new Response('Unauthorized', { status: 401 })
    }
    
    const body = await req.text()
    
    // Validate HMAC signature
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    
    const signatureBuffer = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(body)
    )
    
    const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
    
    if (signature !== expectedSignature) {
      console.error('Invalid signature')
      return new Response('Forbidden', { status: 403 })
    }
    
    const webhookPayload = JSON.parse(body)
    
    // Create admin client
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )
    
    if (webhookPayload.status === 'succeeded') {
      await adminClient
        .from('jobs')
        .update({
          status: 'completed',
          output_video_url: webhookPayload.output[0],
          completed_at: new Date().toISOString()
        })
        .eq('job_id', job_id)
    } else if (webhookPayload.status === 'failed') {
      // Refund logic
      const { data: job, error: jobError } = await adminClient
        .from('jobs')
        .select('user_id, product_id')
        .eq('job_id', job_id)
        .single()
      
      if (jobError || !job) {
        console.error('Job not found:', jobError)
        return new Response('Job not found', { status: 404 })
      }
      
      const { data: product, error: productError } = await adminClient
        .from('products')
        .select('credit_cost')
        .eq('product_id', job.product_id)
        .single()
      
      if (productError || !product) {
        console.error('Product not found:', productError)
        return new Response('Product not found', { status: 404 })
      }
      
      // Refund credits using RPC
      const { error: refundError } = await adminClient.rpc('increment_credits', {
        user_id: job.user_id,
        amount: product.credit_cost
      })
      
      if (refundError) {
        console.error('Refund error:', refundError)
      }
      
      await adminClient
        .from('jobs')
        .update({
          status: 'failed',
          error_message: webhookPayload.error || 'Processing failed'
        })
        .eq('job_id', job_id)
    }
    
    return new Response('OK', { status: 200 })
    
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response('Internal server error', { status: 500 })
  }
})

