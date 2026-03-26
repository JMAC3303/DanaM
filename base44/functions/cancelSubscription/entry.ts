import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subscriptionId } = await req.json();

    // Check if this is a free subscription (doesn't need Stripe cancellation)
    if (subscriptionId.startsWith('free_')) {
      // Find and cancel the subscription in our database only
      const dbSubscriptions = await base44.asServiceRole.entities.Subscription.filter(
        { stripe_subscription_id: subscriptionId },
        '',
        1
      );

      if (dbSubscriptions && dbSubscriptions.length > 0) {
        await base44.asServiceRole.entities.Subscription.update(
          dbSubscriptions[0].id,
          { status: 'cancelled' }
        );
      }

      return Response.json({
        success: true,
        message: 'Subscription cancelled successfully',
      });
    }

    // For Stripe subscriptions, proceed with Stripe API cancellation
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

    if (!stripeKey) {
      return Response.json(
        { error: 'Stripe is not configured' },
        { status: 500 }
      );
    }

    // Cancel the subscription at period end (not immediately)
    const cancelResponse = await fetch(
      `https://api.stripe.com/v1/subscriptions/${subscriptionId}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          cancel_at_period_end: 'true'
        }).toString(),
      }
    );

    if (!cancelResponse.ok) {
      const error = await cancelResponse.json();
      console.error('Stripe subscription cancellation failed:', error);
      return Response.json(
        { error: error.error?.message || 'Failed to cancel subscription' },
        { status: 500 }
      );
    }

    const subscription = await cancelResponse.json();

    // Update the subscription status in our database
    const dbSubscriptions = await base44.asServiceRole.entities.Subscription.filter(
      { stripe_subscription_id: subscriptionId },
      '',
      1
    );

    if (dbSubscriptions && dbSubscriptions.length > 0) {
      await base44.asServiceRole.entities.Subscription.update(
        dbSubscriptions[0].id,
        { cancel_at_period_end: true }
      );
    }

    return Response.json({
      success: true,
      message: 'Subscription cancelled successfully',
    });
  } catch (error) {
    console.error('Cancellation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});