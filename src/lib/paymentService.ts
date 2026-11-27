declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface CreateOrderInput {
  userId: number | string;
  mealId: number | string;
  expectedPrice: number;
}

export interface CreateOrderResponseData {
  paymentId: number | string;
  gatewayOrderId: string;
  amount: number;
  amountInPaise: number;
  currency: string;
  mealId: number | string;
  userId: number | string;
}

export interface CreateOrderResponse {
  status?: number;
  success: boolean;
  message?: string;
  data?: CreateOrderResponseData;
  error?: string;
}

export interface VerifyPaymentInput {
  userId: number | string;
  mealId: number | string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  razorpaySignature: string;
  expectedPrice: number;
}

export interface VerifyPaymentResponse {
  success: boolean;
  bookingCreated?: boolean;
  mealBookingId?: number | string;
  paymentId?: number | string;
  tokenHash?: string;
  tokenQr?: string;
  message?: string;
  error?: string;
}

const getApiUrl = (): string => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  return baseUrl.replace(/\/$/, '');
};

/**
 * Dynamically load Razorpay Checkout SDK script
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.getElementById('razorpay-sdk');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-sdk';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Step 3: Call POST /payments/create-order
 */
export async function createRazorpayOrder(input: CreateOrderInput): Promise<CreateOrderResponse> {
  const url = `${getApiUrl()}/payments/create-order`;

  const userIdNum = Number(input.userId);
  const mealIdNum = Number(input.mealId);

  if (!userIdNum || isNaN(userIdNum)) {
    throw new Error(`Invalid userId for order creation: "${input.userId}". Please sign out and sign back in.`);
  }
  if (!mealIdNum || isNaN(mealIdNum)) {
    throw new Error(`Invalid mealId for order creation: "${input.mealId}".`);
  }

  const payload = {
    userId: userIdNum,
    mealId: mealIdNum,
    expectedPrice: Number(input.expectedPrice),
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const resJson = await response.json();

  if (!response.ok || !resJson.success) {
    const errorMsg =
      resJson.message || resJson.error || `Order creation failed (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return resJson;
}

/**
 * Step 6: Call POST /payments/verify
 */
export async function verifyRazorpayPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResponse> {
  const url = `${getApiUrl()}/payments/verify`;

  const payload = {
    userId: Number(input.userId),
    mealId: Number(input.mealId),
    gatewayOrderId: input.gatewayOrderId,
    gatewayPaymentId: input.gatewayPaymentId,
    razorpaySignature: input.razorpaySignature,
    expectedPrice: Number(input.expectedPrice),
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const resJson = await response.json();

  if (!response.ok || !resJson.success) {
    const errorMsg =
      resJson.message || resJson.error || `Payment verification failed (HTTP ${response.status})`;
    throw new Error(errorMsg);
  }

  return resJson;
}
