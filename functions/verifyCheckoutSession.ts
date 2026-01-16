import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// This function is called from the PaymentSuccess page via fetch()
// fetch() automatically injects the Base44-App-Id header, avoiding the auth error
// This function verifies the Stripe session and idempotently creates/updates the subscription

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    // Initialize Base44 client
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let body;
    try {
      body = await req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return Response.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { sessionId } = body;
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

    console.log('Verifying checkout session:', { sessionId, userId: user.id });

    if (!stripeKey || !sessionId) {
      return Response.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Fetch checkout session from Stripe
    // This is called AFTER user is redirected from checkout, verifying payment intent
    const sessionResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${sessionId}`,
      {
        headers: { Authorization: `Bearer ${stripeKey}` },
      }
    );

    if (!sessionResponse.ok) {
     const stripeError = await sessionResponse.json();
     console.error('Failed to fetch session from Stripe:', stripeError);
     return Response.json(
       { error: 'Failed to verify payment session' },
       { status: 400 }
     );
    }

    const session = await sessionResponse.json();

    // Only process subscription mode sessions
    if (session.mode !== 'subscription') {
      return Response.json(
        { error: 'Invalid session mode' },
        { status: 400 }
      );
    }

    // Verify payment_status is paid
    if (session.payment_status !== 'paid') {
      return Response.json(
        { error: 'Payment not completed' },
        { status: 400 }
      );
    }

    // Fetch full subscription details from Stripe
    const subscriptionResponse = await fetch(
      `https://api.stripe.com/v1/subscriptions/${session.subscription}`,
      {
        headers: { Authorization: `Bearer ${stripeKey}` },
      }
    );

    if (!subscriptionResponse.ok) {
      const stripeError = await subscriptionResponse.json();
      console.error('Failed to fetch subscription from Stripe:', stripeError);
      return Response.json(
        { error: 'Failed to fetch subscription details' },
        { status: 400 }
      );
    }

    const stripeSubscription = await subscriptionResponse.json();
    console.log('Fetched Stripe subscription:', { id: stripeSubscription.id, status: stripeSubscription.status });

    // IDEMPOTENT: Check if subscription already exists for this user
    // This prevents duplicate subscriptions if the user refreshes or webhook runs first
    const existingSubs = await base44.entities.Subscription.filter(
      { stripe_subscription_id: stripeSubscription.id },
      '',
      1
    );

    if (existingSubs && existingSubs.length > 0) {
      // Subscription already created - return success
      console.log('Subscription already exists');
      return Response.json({ success: true, alreadyExists: true });
    }

    // Create subscription in database (webhook is source of truth, but we create here for immediate UX)
    // Webhook will update/verify this record on future subscription lifecycle events
    
    // Validate and safely convert timestamps (Stripe uses seconds, toISOString needs ms)
    let periodStart = null, periodEnd = null;
    try {
      const startTime = stripeSubscription.current_period_start;
      const endTime = stripeSubscription.current_period_end;
      
      console.log('Raw timestamps from Stripe:', { startTime, endTime });
      
      if (startTime && typeof startTime === 'number' && startTime > 0) {
        periodStart = new Date(startTime * 1000).toISOString();
      }
      if (endTime && typeof endTime === 'number' && endTime > 0) {
        periodEnd = new Date(endTime * 1000).toISOString();
      }
      
      console.log('Converted timestamps:', { periodStart, periodEnd });
    } catch (dateError) {
      console.error('Failed to convert timestamps:', { 
        start: stripeSubscription.current_period_start, 
        end: stripeSubscription.current_period_end,
        error: dateError
      });
      return Response.json({ error: 'Invalid subscription timestamps' }, { status: 400 });
    }

    const subscriptionData = {
      user_id: user.id,
      stripe_subscription_id: stripeSubscription.id,
      stripe_customer_id: session.customer,
      plan_type: 'premium',
      status: stripeSubscription.status === 'active' || stripeSubscription.status === 'trialing' ? 'active' : 'past_due',
      current_period_start: periodStart,
      current_period_end: periodEnd,
      cancel_at_period_end: stripeSubscription.cancel_at_period_end,
    };

    console.log('Creating subscription in database:', subscriptionData);
    const created = await base44.entities.Subscription.create(subscriptionData);
    console.log('Subscription created successfully:', { 
      id: created.id, 
      current_period_end: created.current_period_end 
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Verify checkout session error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});