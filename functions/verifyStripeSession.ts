import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const { sessionId } = await req.json();
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

    if (!stripeKey) {
      return Response.json({ error: 'Stripe is not configured' }, { status: 500 });
    }

    if (!sessionId) {
      return Response.json({ error: 'Session ID is required' }, { status: 400 });
    }

    // Retrieve session from Stripe
    const sessionResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${sessionId}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
        },
      }
    );

    if (!sessionResponse.ok) {
      return Response.json(
        { error: 'Failed to verify session with Stripe' },
        { status: 400 }
      );
    }

    const session = await sessionResponse.json();

    // Check if session is valid and completed
    if (session.payment_status !== 'paid') {
      return Response.json(
        { error: 'Payment not completed' },
        { status: 400 }
      );
    }

    // Session is valid
    return Response.json({
      success: true,
      customerId: session.customer,
      subscriptionId: session.subscription,
      status: session.payment_status,
    });
  } catch (error) {
    console.error('Session verification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});