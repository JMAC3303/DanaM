import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amountDollars } = await req.json();

    if (!amountDollars || amountDollars < 1) {
      return Response.json({ error: 'Invalid donation amount' }, { status: 400 });
    }

    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    const appUrl = Deno.env.get('APP_URL');

    if (!stripeKey || !appUrl) {
      return Response.json({ error: 'Server configuration missing' }, { status: 500 });
    }

    const amountInCents = Math.round(amountDollars * 100);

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

    const customer = await customerResponse.json();
    if (!customer.id) {
      return Response.json({ error: 'Failed to create Stripe customer' }, { status: 500 });
    }

    // Create one-time payment checkout session
    const checkoutParams = new URLSearchParams({
      customer: customer.id,
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': amountInCents.toString(),
      'line_items[0][price_data][product_data][name]': 'Calling Navigator – Ministry Support',
      'line_items[0][price_data][product_data][description]': 'Thank you for supporting Calling Navigator! Your generosity helps us serve more people.',
      'line_items[0][quantity]': '1',
      mode: 'payment',
      billing_address_collection: 'required',
      success_url: `${appUrl}/PaymentSuccess?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/Support`,
      'metadata[base44_user_id]': user.id,
      'metadata[donation_type]': 'one_time',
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
      console.error('Stripe session error:', JSON.stringify(error));
      return Response.json({ error: error.error?.message || 'Failed to create session' }, { status: 500 });
    }

    const session = await sessionResponse.json();
    return Response.json({ sessionId: session.id, url: session.url });

  } catch (error) {
    console.error('Donation session error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});