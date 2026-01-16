import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req, { requireAuth: false });
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    if (!stripeKey || !stripeWebhookSecret) {
      return Response.json(
        { error: 'Stripe not configured' },
        { status: 500 }
      );
    }

    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      return Response.json(
        { error: 'No signature provided' },
        { status: 401 }
      );
    }

    const body = await req.text();

    // Verify webhook signature using Deno's Web Crypto API
    const encoder = new TextEncoder();
    const splitSignature = signature.split(',').reduce((acc, item) => {
      const [key, val] = item.split('=');
      acc[key] = val;
      return acc;
    }, {});

    const signedContent = `${splitSignature.t}.${splitSignature.v1}`;
    const secretKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(stripeWebhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const computedHash = await crypto.subtle.sign(
      'HMAC',
      secretKey,
      encoder.encode(signedContent)
    );

    const computedSignature = Array.from(new Uint8Array(computedHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (computedSignature !== splitSignature.v1) {
      console.error('Invalid Stripe webhook signature');
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      if (session.mode === 'subscription') {
        // Get customer ID and retrieve full subscription details from Stripe
        const customerId = session.customer;
        
        if (!customerId) {
          console.error('No customer ID in session');
          return Response.json({ success: true }); // Return 200 to prevent retries
        }

        // Fetch subscription details from Stripe
        const subscriptionResponse = await fetch(
          `https://api.stripe.com/v1/subscriptions/${session.subscription}`,
          {
            headers: { Authorization: `Bearer ${stripeKey}` },
          }
        );

        if (!subscriptionResponse.ok) {
          console.error('Failed to fetch subscription from Stripe');
          return Response.json({ success: true });
        }

        const stripeSubscription = await subscriptionResponse.json();

        // Fetch customer to get email
        const customerResponse = await fetch(
          `https://api.stripe.com/v1/customers/${customerId}`,
          {
            headers: { Authorization: `Bearer ${stripeKey}` },
          }
        );

        if (!customerResponse.ok) {
          console.error('Failed to fetch customer from Stripe');
          return Response.json({ success: true });
        }

        const customer = await customerResponse.json();

        // Find user by email
        const users = await base44.asServiceRole.entities.User.filter(
          { email: customer.email },
          '',
          1
        );

        if (!users || users.length === 0) {
          console.error('User not found for email:', customer.email);
          return Response.json({ success: true });
        }

        const user = users[0];

        // Check if subscription already exists
        const existingSubs = await base44.asServiceRole.entities.Subscription.filter(
          { stripe_customer_id: customerId },
          '',
          1
        );

        if (existingSubs && existingSubs.length > 0) {
          console.log('Subscription already exists for customer:', customerId);
          return Response.json({ success: true });
        }

        // Create subscription in our database
        const subscriptionData = {
          user_id: user.id,
          stripe_subscription_id: stripeSubscription.id,
          stripe_customer_id: customerId,
          plan_type: 'premium',
          status: stripeSubscription.status === 'active' || stripeSubscription.status === 'trialing' ? 'active' : 'past_due',
          current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: stripeSubscription.cancel_at_period_end,
        };

        await base44.asServiceRole.entities.Subscription.create(subscriptionData);
        console.log('Subscription created for user:', user.email, 'ID:', subscriptionData.stripe_subscription_id);
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});