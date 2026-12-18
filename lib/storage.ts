import { createClient } from '@supabase/supabase-js'

// Helper function to get admin client
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Upload a payment method image to Supabase Storage
 * @param file - The image file to upload
 * @param paymentMethodId - The ID of the payment method
 * @returns The public URL of the uploaded image
 */
export async function uploadPaymentMethodImage(file: File, paymentMethodId: string): Promise<string> {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    const fileExt = file.name.split('.').pop()
    const fileName = `${paymentMethodId}.${fileExt}`
    const filePath = `${fileName}`

    const { data, error } = await supabaseAdmin.storage
      .from('payment-methods')
      .upload(filePath, file, {
        upsert: true,
        cacheControl: '3600',
      })

    if (error) throw error

    // Get public URL
    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('payment-methods')
      .getPublicUrl(filePath)

    return publicUrl
  } catch (error) {
    console.error('Error uploading payment method image:', error)
    throw error
  }
}

/**
 * Delete a payment method image from Supabase Storage
 * @param imageUrl - The public URL of the image to delete
 */
export async function deletePaymentMethodImage(imageUrl: string): Promise<void> {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    // Extract file path from URL
    const url = new URL(imageUrl)
    const pathParts = url.pathname.split('/')
    const fileName = pathParts[pathParts.length - 1]

    const { error } = await supabaseAdmin.storage
      .from('payment-methods')
      .remove([fileName])

    if (error) throw error
  } catch (error) {
    console.error('Error deleting payment method image:', error)
    throw error
  }
}

/**
 * Get all payment methods with their image URLs
 * @returns Array of payment methods
 */
export async function getPaymentMethods(): Promise<any[]> {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    const { data, error } = await supabaseAdmin
      .from('payment_methods')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching payment methods:', error)
    throw error
  }
}

/**
 * Create a new payment method with image
 * @param paymentMethod - Payment method data
 * @param imageFile - Optional image file
 * @returns The created payment method
 */
export async function createPaymentMethod(
  paymentMethod: {
    method_name: string
    method_type: string
    provider_name?: string
    account_details?: string
    instructions?: string
  },
  imageFile?: File
): Promise<any> {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    // First create the payment method
    const { data: methodData, error: methodError } = await supabaseAdmin
      .from('payment_methods')
      .insert([{
        method_name: paymentMethod.method_name,
        method_type: paymentMethod.method_type,
        provider_name: paymentMethod.provider_name,
        account_details: paymentMethod.account_details,
        instructions: paymentMethod.instructions,
        is_active: true,
      }])
      .select()
      .single()

    if (methodError) throw methodError

    // If image file is provided, upload it
    if (imageFile && methodData) {
      const imageUrl = await uploadPaymentMethodImage(imageFile, methodData.id)

      // Update the payment method with the image URL
      const { data: updatedData, error: updateError } = await supabaseAdmin
        .from('payment_methods')
        .update({ image_url: imageUrl })
        .eq('id', methodData.id)
        .select()
        .single()

      if (updateError) throw updateError
      return updatedData
    }

    return methodData
  } catch (error) {
    console.error('Error creating payment method:', error)
    throw error
  }
}

/**
 * Update an existing payment method
 * @param id - Payment method ID
 * @param updates - Fields to update
 * @param imageFile - Optional new image file
 * @returns The updated payment method
 */
export async function updatePaymentMethod(
  id: string,
  updates: {
    method_name?: string
    method_type?: string
    provider_name?: string
    account_details?: string
    instructions?: string
    is_active?: boolean
    image_url?: string
  },
  imageFile?: File
): Promise<any> {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    // If new image is provided, delete old one and upload new one
    if (imageFile) {
      // Get current payment method to check for existing image
      const { data: currentMethod } = await supabaseAdmin
        .from('payment_methods')
        .select('image_url')
        .eq('id', id)
        .single()

      if (currentMethod?.image_url) {
        await deletePaymentMethodImage(currentMethod.image_url)
      }

      const imageUrl = await uploadPaymentMethodImage(imageFile, id)
      updates.image_url = imageUrl
    }

    const { data, error } = await supabaseAdmin
      .from('payment_methods')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating payment method:', error)
    throw error
  }
}

/**
 * Delete a payment method
 * @param id - Payment method ID
 */
export async function deletePaymentMethod(id: string): Promise<void> {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    // Get payment method to delete its image
    const { data: method } = await supabaseAdmin
      .from('payment_methods')
      .select('image_url')
      .eq('id', id)
      .single()

    if (method?.image_url) {
      await deletePaymentMethodImage(method.image_url)
    }

    const { error } = await supabaseAdmin
      .from('payment_methods')
      .delete()
      .eq('id', id)

    if (error) throw error
  } catch (error) {
    console.error('Error deleting payment method:', error)
    throw error
  }
}
