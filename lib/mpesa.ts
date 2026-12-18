// M-Pesa STK Push Implementation for Eliquick Open Class Payments

interface MpesaConfig {
  consumerKey: string
  consumerSecret: string
  passkey: string
  shortcode: string
  environment: 'sandbox' | 'production'
  callbackUrl: string
  transactionType: string
}

interface STKPushRequest {
  phoneNumber: string
  amount: number
  accountReference: string
  transactionDesc: string
}

interface STKPushResponse {
  success: boolean
  checkoutRequestID?: string
  responseCode?: string
  responseMessage?: string
  error?: string
}

// Get M-Pesa configuration from environment
function getMpesaConfig(): MpesaConfig {
  return {
    consumerKey: process.env.MPESA_CONSUMER_KEY || '',
    consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
    passkey: process.env.MPESA_PASSKEY || '',
    shortcode: process.env.MPESA_SHORTCODE || '174379',
    environment: (process.env.MPESA_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox',
    callbackUrl: process.env.MPESA_CALLBACK_URL || '',
    transactionType: process.env.MPESA_TRANSACTION_TYPE || 'CustomerPayBillOnlineOnline'
  }
}

// Generate M-Pesa access token
async function getAccessToken(): Promise<string> {
  const config = getMpesaConfig()
  
  const auth = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString('base64')
  
  const baseUrl = config.environment === 'sandbox' 
    ? 'https://sandbox.safaricom.co.ke' 
    : 'https://api.safaricom.co.ke'
  
  const response = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    method: 'GET',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    }
  })
  
  if (!response.ok) {
    throw new Error('Failed to get M-Pesa access token')
  }
  
  const data = await response.json()
  return data.access_token
}

// Generate timestamp for password
function generateTimestamp(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  
  return `${year}${month}${day}${hours}${minutes}${seconds}`
}

// Generate password for STK Push
function generatePassword(shortcode: string, passkey: string, timestamp: string): string {
  const passwordString = `${shortcode}${passkey}${timestamp}`
  return Buffer.from(passwordString).toString('base64')
}

// Initiate STK Push
export async function initiateSTKPush(request: STKPushRequest): Promise<STKPushResponse> {
  try {
    const config = getMpesaConfig()
    
    // Validate configuration
    if (!config.consumerKey || !config.consumerSecret || !config.passkey) {
      return {
        success: false,
        error: 'M-Pesa configuration incomplete. Please check environment variables.'
      }
    }
    
    // Get access token
    const accessToken = await getAccessToken()
    
    // Generate password
    const timestamp = generateTimestamp()
    const password = generatePassword(config.shortcode, config.passkey, timestamp)
    
    // Format phone number (remove leading 0 and add 254)
    const formattedPhone = request.phoneNumber.startsWith('0')
      ? `254${request.phoneNumber.substring(1)}`
      : request.phoneNumber.startsWith('+254')
      ? request.phoneNumber.substring(1)
      : request.phoneNumber
    
    // Prepare STK Push request
    const stkPushPayload = {
      BusinessShortCode: config.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: config.transactionType,
      Amount: request.amount,
      PartyA: formattedPhone,
      PartyB: config.shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: config.callbackUrl,
      AccountReference: request.accountReference,
      TransactionDesc: request.transactionDesc
    }
    
    const baseUrl = config.environment === 'sandbox' 
      ? 'https://sandbox.safaricom.co.ke' 
      : 'https://api.safaricom.co.ke'
    
    const response = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(stkPushPayload)
    })
    
    const data = await response.json()
    
    if (response.ok && data.ResponseCode === '0') {
      return {
        success: true,
        checkoutRequestID: data.CheckoutRequestID,
        responseCode: data.ResponseCode,
        responseMessage: data.ResponseDescription
      }
    } else {
      return {
        success: false,
        responseCode: data.ResponseCode,
        responseMessage: data.ResponseDescription || data.errorMessage || 'STK Push failed',
        error: data.errorMessage || 'STK Push request failed'
      }
    }
  } catch (error) {
    console.error('M-Pesa STK Push error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }
  }
}

// Process M-Pesa callback
export interface MpesaCallbackData {
  Body: {
    stkCallback: {
      MerchantRequestID: string
      CheckoutRequestID: string
      ResultCode: number
      ResultDesc: string
      CallbackMetadata?: {
        Item: Array<{
          Name: string
          Value: string | number
        }>
      }
    }
  }
}

export function processMpesaCallback(callbackData: MpesaCallbackData): {
  success: boolean
  checkoutRequestID: string
  result: {
    code: number
    description: string
    amount?: number
    mpesaReceipt?: string
    transactionDate?: string
    phoneNumber?: string
  }
} {
  const stkCallback = callbackData.Body.stkCallback
  
  const result = {
    code: stkCallback.ResultCode,
    description: stkCallback.ResultDesc
  }
  
  // Extract metadata if available
  if (stkCallback.CallbackMetadata && stkCallback.CallbackMetadata.Item) {
    const metadata = stkCallback.CallbackMetadata.Item
    const amount = metadata.find(item => item.Name === 'Amount')
    const receipt = metadata.find(item => item.Name === 'M-Pesa Receipt')
    const date = metadata.find(item => item.Name === 'Transaction Date')
    const phone = metadata.find(item => item.Name === 'PhoneNumber')
    
    if (amount) result.amount = Number(amount.Value)
    if (receipt) result.mpesaReceipt = String(receipt.Value)
    if (date) result.transactionDate = String(date.Value)
    if (phone) result.phoneNumber = String(phone.Value)
  }
  
  return {
    success: stkCallback.ResultCode === 0,
    checkoutRequestID: stkCallback.CheckoutRequestID,
    result
  }
}
