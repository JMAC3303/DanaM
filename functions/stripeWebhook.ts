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

    // Verify webhook signature
    const crypto = await import('npm:crypto');
    const hmac = crypto.createHmac('sha256', stripeWebhookSecret);
    const [timestamp, signedContent] = signature.split(',')[0].split('=')[1] && signature.split(',').map(s => s.split('=')[1]);
    
    // Manual signature verification for Stripe
    const splitSignature = signature.split(',').reduce((acc, item) => {
      const [key, val] = item.split('=');
      acc[key] = val;
      return acc;
    }, {});

    const computedHash = await crypto.subtle.sign(
      'HMAC',
      await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(stripeWebhookSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      ),
      new TextEncoder().encode(`${splitSignature.t}.${splitSignature.v1}`)
    );

    const computedSignature = Array.from(new Uint8Array(computedHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (computedSignature !== splitSignature.v1) {
      console.error('Invalid signature');
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      if (session.mode === 'subscription') {
        // Get customer email to find the user
        const userEmail = session.customer_email;

        if (!userEmail) {
          console.error('No customer email in session');
          return Response.json({ success: false }, { status: 400 });
        }

        // Find user by email
        const users = await base44.asServiceRole.entities.User.filter(
          { email: userEmail },
          '',
          1
        );

        if (!users || users.length === 0) {
          console.error('User not found:', userEmail);
          return Response.json({ success: false }, { status: 400 });
        }

        const user = users[0];

        // Check if subscription already exists
        const existingSubs = await base44.asServiceRole.entities.Subscription.filter(
          { stripe_customer_id: session.customer },
          '',
          1
        );

        if (existingSubs && existingSubs.length > 0) {
          console.log('Subscription already exists');
          return Response.json({ success: true });
        }

        // Create subscription in our database
        await base44.asServiceRole.entities.Subscription.create({
          user_id: user.id,
          stripe_subscription_id: session.subscription,
          stripe_customer_id: session.customer,
          plan_type: 'premium',
          status: 'active',
          current_period_start: new Date(session.created * 1000).toISOString(),
          current_period_end: new Date((session.created + 2592000) * 1000).toISOString(), // 30 days later
        });

        console.log('Subscription created for user:', user.email);
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});