import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user already has an active subscription
    const existingSubscriptions = await base44.asServiceRole.entities.Subscription.filter({
      user_id: user.id,
      status: 'active'
    });

    if (existingSubscriptions && existingSubscriptions.length > 0) {
      return Response.json({ error: 'You already have an active subscription' }, { status: 400 });
    }

    // Create subscription record for free plan
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    const subscription = await base44.asServiceRole.entities.Subscription.create({
      user_id: user.id,
      stripe_subscription_id: `free_${user.id}_${Date.now()}`,
      stripe_customer_id: `free_customer_${user.id}`,
      plan_type: 'premium',
      status: 'active',
      current_period_start: new Date().toISOString(),
      current_period_end: oneYearFromNow.toISOString(),
      cancel_at_period_end: false
    });

    // Send premium welcome email
    await base44.asServiceRole.functions.invoke('sendPremiumWelcomeEmail', {
      user_id: user.id
    });

    return Response.json({ 
      success: true,
      subscription_id: subscription.id
    });

  } catch (error) {
    console.error('Error creating free subscription:', error);
    return Response.json({ 
      error: error.message || 'Failed to create subscription' 
    }, { status: 500 });
  }
});