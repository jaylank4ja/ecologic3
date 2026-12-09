import { loadStripe } from '@stripe/stripe-js';

let stripePromiseCached: Promise<any> | null = null;

export async function getStripePromise() {
  if (stripePromiseCached) return stripePromiseCached;

  let key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    key = localStorage.getItem('VITE_STRIPE_PUBLISHABLE_KEY') || '';
  }

  if (!key) {
    try {
      const res = await fetch('/api/stripe-publishable-key');
      if (res.ok) {
        const data = await res.json();
        if (data.publishableKey) {
          key = data.publishableKey;
          localStorage.setItem('VITE_STRIPE_PUBLISHABLE_KEY', key);
        }
      }
    } catch (e) {
      console.warn('Failed to fetch stripe publishable key dynamically:', e);
    }
  }

  if (key && key.trim() !== '') {
    stripePromiseCached = loadStripe(key.trim());
    return stripePromiseCached;
  }
  return null;
}

export const stripePromise = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) 
  : null;

export async function createCheckoutSession(params: {
  planName: string;
  priceAmount: number;
  userId: string;
  userEmail: string;
  proratedFrom?: string;
  unusedValue?: number;
  remainingNewValue?: number;
  daysRemaining?: number;
}) {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    const storedStripeKey = localStorage.getItem('STRIPE_SECRET_KEY');
    const storedStripePublishableKey = localStorage.getItem('VITE_STRIPE_PUBLISHABLE_KEY');
    const storedSupabaseUrl = localStorage.getItem('VITE_SUPABASE_URL');
    const storedSupabaseAnonKey = localStorage.getItem('VITE_SUPABASE_ANON_KEY');
    const storedSupabaseServiceRoleKey = localStorage.getItem('SUPABASE_SERVICE_ROLE_KEY');

    if (storedStripeKey) headers['x-stripe-secret-key'] = storedStripeKey;
    if (storedStripePublishableKey) headers['x-stripe-publishable-key'] = storedStripePublishableKey;
    if (storedSupabaseUrl) headers['x-supabase-url'] = storedSupabaseUrl;
    if (storedSupabaseAnonKey) headers['x-supabase-anon-key'] = storedSupabaseAnonKey;
    if (storedSupabaseServiceRoleKey) headers['x-supabase-service-role-key'] = storedSupabaseServiceRoleKey;

    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });

    const text = await response.text();
    console.log('Server response:', text);
    
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error(`Invalid server response: ${text.substring(0, 100)}`);
    }

    if (!response.ok) {
      console.error(`Checkout failed with status ${response.status}. Response:`, text);
      throw new Error(data.error || `Server returned ${response.status}: ${text.substring(0, 50)}`);
    }

    const { url, sessionId } = data;
    
    // Redirect to Stripe Checkout using the most robust method
    if (sessionId) {
      if (sessionId.startsWith('mock_sid_')) {
        console.log('Redirecting to Mock Stripe Sandbox...');
        if (url) {
          window.location.href = url;
          return;
        }
      }
      
      // Prefer modern direct host redirect to Stripe-hosted URL
      if (url) {
        console.log('Redirecting via direct Stripe checkout page:', url);
        window.location.href = url;
        return;
      }

      const stripe = await getStripePromise();
      if (stripe) {
        console.log('Redirecting via stripe.redirectToCheckout');
        const { error } = await (stripe as any).redirectToCheckout({ sessionId });
        if (error) {
          console.error('redirectToCheckout error:', error);
          if (url) window.location.href = url; // Fallback
        }
      } else {
        throw new Error('Stripe could not be initialized and no URL was provided');
      }
    } else if (url) {
      console.log('Redirecting via window.location.href');
      window.location.href = url;
    } else {
      throw new Error('No checkout URL or Session ID received from server');
    }
  } catch (error) {
    console.error('Checkout error:', error);
    throw error;
  }
}
