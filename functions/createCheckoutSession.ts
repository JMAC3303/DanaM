import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { couponCode, planType } = await req.json();
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

    if (!stripeKey) {
      return Response.json(
        { error: 'Stripe is not configured' },
        { status: 500 }
      );
    }

    // Premium plan price in cents ($9.99/month = 999 cents)
    let priceInCents = 999;
    let productName = 'Premium Monthly';

    // Calculate discount if coupon provided
    let discountCouponId = null;
    if (couponCode) {
      const coupons = await base44.asServiceRole.entities.Coupon.filter(
        { code: couponCode.toUpperCase() },
        '',
        1
      );

      if (coupons && coupons.length > 0) {
        const coupon = coupons[0];

        // Validate coupon
        if (!coupon.is_active) {
          return Response.json({ error: 'Coupon is not active' }, { status: 400 });
        }

        if (coupon.expires_at && new Date() > new Date(coupon.expires_at)) {
          return Response.json({ error: 'Coupon has expired' }, { status: 400 });
        }

        if (coupon.usage_limit_type === 'single_use' && coupon.times_used >= 1) {
          return Response.json({ error: 'Coupon has been used' }, { status: 400 });
        }

        if (
          coupon.usage_limit_type === 'multiple_use' &&
          coupon.times_used >= coupon.usage_limit
        ) {
          return Response.json({ error: 'Coupon usage limit reached' }, { status: 400 });
        }

        // Apply discount to price
        if (coupon.discount_type === 'percent') {
          priceInCents = Math.round(priceInCents * (1 - coupon.discount_value / 100));
        } else if (coupon.discount_type === 'fixed') {
          priceInCents = Math.max(0, priceInCents - coupon.discount_value * 100);
        }
      }
    }

    // Create Stripe customer
    const customerResponse = await fetch('https://api.stripe.com/v1/customers', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        email: user.email,
        'metadata[user_id]': user.id,
      }).toString(),
    });

    if (!customerResponse.ok) {
      const error = await customerResponse.json();
      console.error('Stripe customer creation failed - Status:', customerResponse.status);
      console.error('Stripe error response:', JSON.stringify(error, null, 2));
      return Response.json({ error: error.error?.message || 'Failed to create Stripe customer' }, { status: 500 });
    }

    const customer = await customerResponse.json();
    if (!customer.id) {
      console.error('No customer ID returned:', customer);
      return Response.json({ error: 'Failed to create Stripe customer' }, { status: 500 });
    }

    // Create checkout session
    // CRITICAL: success_url and cancel_url MUST redirect to actual Base44 frontend pages
    // using proper routes (not query params), so the frontend can call backend functions
    // via base44.functions.invoke() which automatically injects Base44-App-Id header.
    // Use explicit APP_URL env var (set to app domain) to ensure correct redirects.
    const appUrl = Deno.env.get('APP_URL');
    if (!appUrl) {
      return Response.json(
        { error: 'APP_URL environment variable is required' },
        { status: 500 }
      );
    }

    // Routes must match actual Base44 page files (pages/PaymentSuccess.js, pages/PaymentCancel.js)
    // Base44 routes pages using the file name, so pages/PaymentSuccess.js is at /PaymentSuccess
    // Stripe will redirect here after checkout, and pages use useSearchParams to extract session_id
    const checkoutParams = new URLSearchParams({
      customer: customer.id,
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': priceInCents.toString(),
      'line_items[0][price_data][product_data][name]': productName,
      'line_items[0][price_data][recurring][interval]': 'month',
      'line_items[0][price_data][recurring][interval_count]': '1',
      'line_items[0][quantity]': '1',
      mode: 'subscription',
      'billing_address_collection': 'required',
      success_url: `${appUrl}/PaymentSuccess?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/PaymentCancel`,
      // Store base44_user_id in metadata so webhook can match user without relying on email lookup
      'metadata[base44_user_id]': user.id,
    });

    const sessionResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: checkoutParams.toString(),
    });

    if (!sessionResponse.ok) {
      const error = await sessionResponse.json();
      console.error('Stripe session creation failed - Status:', sessionResponse.status);
      console.error('Stripe error response:', JSON.stringify(error, null, 2));
      return Response.json(
        { error: error.error?.message || 'Failed to create checkout session' },
        { status: 500 }
      );
    }

    const session = await sessionResponse.json();

    if (!session.id) {
      console.error('No session ID returned:', session);
      return Response.json(
        { error: 'Failed to create checkout session' },
        { status: 500 }
      );
    }

    return Response.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});