import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

    if (!stripeKey || !stripeWebhookSecret) {
      console.error('Stripe configuration missing');
      return Response.json(
        { error: 'Stripe not configured' },
        { status: 500 }
      );
    }

    // Get signature from header BEFORE reading body
    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      console.error('No Stripe signature header provided');
      return Response.json(
        { error: 'No signature provided' },
        { status: 401 }
      );
    }

    // Read raw body as text for signature verification
    const body = await req.text();

    // CRITICAL: Verify webhook signature BEFORE parsing JSON or trusting the event
    // Use Stripe's official algorithm: timestamp.v1_signature = HMAC-SHA256(secret, timestamp.body)
    const encoder = new TextEncoder();
    
    // Parse Stripe signature header: t=timestamp,v1=signature[,...]
    const signatureMap = {};
    signature.split(',').forEach((part) => {
      const [key, value] = part.trim().split('=');
      signatureMap[key] = value;
    });

    const timestamp = signatureMap.t;
    const providedSignature = signatureMap.v1;

    if (!timestamp || !providedSignature) {
      console.error('Invalid signature format: missing timestamp or v1 signature');
      return Response.json(
        { error: 'Invalid signature format' },
        { status: 401 }
      );
    }

    // Construct signed content: timestamp.body (Stripe's algorithm)
    const signedContent = `${timestamp}.${body}`;

    // Import the webhook secret as HMAC key
    const secretKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(stripeWebhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    // Compute HMAC-SHA256 signature
    const computedHashBuffer = await crypto.subtle.sign(
      'HMAC',
      secretKey,
      encoder.encode(signedContent)
    );

    // Convert to hex string
    const computedSignature = Array.from(new Uint8Array(computedHashBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Constant-time comparison to prevent timing attacks
    if (!constantTimeEqual(computedSignature, providedSignature)) {
      console.error('Invalid Stripe webhook signature: computed signature does not match');
      return Response.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // ONLY after signature verification passes, parse the JSON
    let event;
    try {
      event = JSON.parse(body);
    } catch (e) {
      console.error('Failed to parse webhook body as JSON:', e.message);
      return Response.json(
        { error: 'Invalid JSON' },
        { status: 400 }
      );
    }

    // Initialize Base44 SDK with service role (no user auth needed for webhook)
    const base44 = createClientFromRequest(req, { requireAuth: false });

    // Handle checkout.session.completed event (both subscription and one-time payment)
    if (event.type === 'checkout.session.completed') {
      await handleCheckoutSessionCompleted(event, base44, stripeKey);
    }
    // Handle subscription updated event (status changes, cancellation flags, etc.)
    else if (event.type === 'customer.subscription.updated') {
      await handleSubscriptionUpdated(event, base44);
    }
    // Handle subscription deleted event
    else if (event.type === 'customer.subscription.deleted') {
      await handleSubscriptionDeleted(event, base44);
    }
    // Handle payment failed event
    else if (event.type === 'invoice.payment_failed') {
      await handlePaymentFailed(event, base44);
    }
    // Ignore other event types silently (Stripe sends many event types)
    else {
      console.log(`Ignoring Stripe event type: ${event.type}`);
    }

    // Return 200 only after all operations succeeded
    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error.message);
    // Return 500 so Stripe retries
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

// Constant-time string comparison to prevent timing attacks
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

// Handle checkout.session.completed event
async function handleCheckoutSessionCompleted(event, base44, stripeKey) {
  const session = event.data.object;
  const userId = session.metadata?.base44_user_id;

  if (!userId) {
    console.error('No base44_user_id in checkout session metadata');
    return;
  }

  // Handle ONE-TIME donation payment
  if (session.mode === 'payment' && session.metadata?.donation_type === 'one_time') {
    const amountPaid = (session.amount_total || 0) / 100;

    // Check idempotency for this specific session
    const existingDonation = await base44.asServiceRole.entities.Donation.filter(
      { stripe_session_id: session.id },
      '',
      1
    );
    if (existingDonation && existingDonation.length > 0) {
      console.log('Donation already recorded for session:', session.id);
      return;
    }

    // Record the donation
    await base44.asServiceRole.entities.Donation.create({
      user_id: userId,
      user_email: session.customer_details?.email || '',
      amount: amountPaid,
      stripe_session_id: session.id,
      stripe_payment_intent_id: session.payment_intent || '',
      donated_at: new Date().toISOString(),
      status: 'completed',
    });

    // Check if user already has active subscription (donating again)
    const existingSub = await base44.asServiceRole.entities.Subscription.filter(
      { user_id: userId, status: 'active' },
      '',
      1
    );
    if (existingSub && existingSub.length > 0) {
      console.log('User already has access, donation recorded without new subscription. User:', userId);
      return;
    }

    // Grant permanent premium access (first-time donor)
    await base44.asServiceRole.entities.Subscription.create({
      user_id: userId,
      stripe_subscription_id: session.payment_intent || session.id,
      stripe_customer_id: session.customer,
      plan_type: 'premium',
      status: 'active',
      cancel_at_period_end: false,
      amount_paid: amountPaid,
    });

    console.log('One-time donation access granted for user:', userId, 'Amount: $' + amountPaid);

    try {
      await base44.functions.invoke('sendPremiumWelcomeEmail', { user_id: userId });
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError.message);
    }
    return;
  }

  // Handle SUBSCRIPTION mode (legacy / org plans)
  if (session.mode !== 'subscription') {
    console.log('Ignoring unrecognized checkout mode:', session.mode);
    return;
  }

  if (!session.subscription) {
    console.error('No subscription ID in checkout session');
    return;
  }

  // Check if subscription already exists (idempotency)
  const existingSubs = await base44.asServiceRole.entities.Subscription.filter(
    { stripe_subscription_id: session.subscription },
    '',
    1
  );

  if (existingSubs && existingSubs.length > 0) {
    console.log('Subscription already exists:', session.subscription);
    return;
  }

  // Fetch full subscription details from Stripe
  const subscriptionResponse = await fetch(
    `https://api.stripe.com/v1/subscriptions/${session.subscription}`,
    { headers: { Authorization: `Bearer ${stripeKey}` } }
  );

  if (!subscriptionResponse.ok) {
    console.error('Failed to fetch subscription from Stripe:', subscriptionResponse.status);
    throw new Error('Failed to fetch subscription from Stripe');
  }

  const stripeSubscription = await subscriptionResponse.json();

  const subscriptionData = {
    user_id: userId,
    stripe_subscription_id: stripeSubscription.id,
    stripe_customer_id: session.customer,
    plan_type: 'premium',
    status: (stripeSubscription.status === 'active' || stripeSubscription.status === 'trialing') ? 'active' : 'past_due',
    current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
    current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
    cancel_at_period_end: stripeSubscription.cancel_at_period_end,
  };

  await base44.asServiceRole.entities.Subscription.create(subscriptionData);
  console.log('Subscription created for user:', userId, 'Stripe sub ID:', stripeSubscription.id);

  try {
    await base44.functions.invoke('sendPremiumWelcomeEmail', { user_id: userId });
    console.log('Premium welcome email queued for user:', userId);
  } catch (emailError) {
    console.error('Failed to send welcome email:', emailError.message);
  }
}

// Handle customer.subscription.updated event
async function handleSubscriptionUpdated(event, base44) {
  const stripeSubscription = event.data.object;

  if (!stripeSubscription.id) {
    console.error('No subscription ID in subscription.updated event');
    return;
  }

  // Find and update the subscription record
  const subs = await base44.asServiceRole.entities.Subscription.filter(
    { stripe_subscription_id: stripeSubscription.id },
    '',
    1
  );

  if (!subs || subs.length === 0) {
    console.log('Subscription not found in database:', stripeSubscription.id);
    return;
  }

  const subscription = subs[0];

  // Update subscription status and period
  const updateData = {
    status: (stripeSubscription.status === 'active' || stripeSubscription.status === 'trialing') ? 'active' : stripeSubscription.status === 'canceled' ? 'cancelled' : 'past_due',
    current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
    current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
    cancel_at_period_end: stripeSubscription.cancel_at_period_end,
  };

  await base44.asServiceRole.entities.Subscription.update(subscription.id, updateData);
  console.log('Subscription updated:', stripeSubscription.id);
}

// Handle customer.subscription.deleted event
async function handleSubscriptionDeleted(event, base44) {
  const stripeSubscription = event.data.object;

  if (!stripeSubscription.id) {
    console.error('No subscription ID in subscription.deleted event');
    return;
  }

  // Find and update the subscription record
  const subs = await base44.asServiceRole.entities.Subscription.filter(
    { stripe_subscription_id: stripeSubscription.id },
    '',
    1
  );

  if (!subs || subs.length === 0) {
    console.log('Subscription not found in database:', stripeSubscription.id);
    return;
  }

  const subscription = subs[0];

  // Mark as cancelled
  await base44.asServiceRole.entities.Subscription.update(subscription.id, {
    status: 'cancelled',
  });

  console.log('Subscription marked as cancelled:', stripeSubscription.id);
}

// Handle invoice.payment_failed event
async function handlePaymentFailed(event, base44) {
  const invoice = event.data.object;

  if (!invoice.subscription) {
    console.log('Invoice has no subscription, ignoring');
    return;
  }

  // Find subscription and update status to past_due
  const subs = await base44.asServiceRole.entities.Subscription.filter(
    { stripe_subscription_id: invoice.subscription },
    '',
    1
  );

  if (!subs || subs.length === 0) {
    console.log('Subscription not found:', invoice.subscription);
    return;
  }

  const subscription = subs[0];

  await base44.asServiceRole.entities.Subscription.update(subscription.id, {
    status: 'past_due',
  });

  console.log('Subscription marked as past_due due to payment failure:', invoice.subscription);
}