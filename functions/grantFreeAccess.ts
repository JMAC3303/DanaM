import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, reason } = await req.json();

    if (!name || !reason) {
      return Response.json({ error: 'Name and reason are required' }, { status: 400 });
    }

    // Check if user already has an active subscription
    const existing = await base44.asServiceRole.entities.Subscription.filter(
      { user_id: user.id, status: 'active' },
      '',
      1
    );

    if (existing && existing.length > 0) {
      return Response.json({ success: true, message: 'Already has access' });
    }

    // Grant free permanent access
    await base44.asServiceRole.entities.Subscription.create({
      user_id: user.id,
      stripe_subscription_id: `free_access_${user.id}_${Date.now()}`,
      stripe_customer_id: `free_${user.id}`,
      plan_type: 'premium',
      status: 'active',
      cancel_at_period_end: false,
      amount_paid: 0,
    });

    // Log the bypass request for admin awareness
    console.log(`Free access granted to ${user.email} | Name: ${name} | Reason: ${reason}`);

    // Send a warm welcome email
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      subject: 'Welcome to Calling Navigator — Full Access Unlocked!',
      body: `
        <p>Hi ${name},</p>
        <p>We're so glad you're here. Your access to all of Calling Navigator's features has been unlocked — permanently and with no cost to you.</p>
        <p>We believe every person deserves to discover their God-given calling, regardless of financial circumstances. Thank you for trusting us with your journey.</p>
        <p>Head to your Dashboard to explore your results, access the encouragement email series, and more.</p>
        <p>Blessings,<br/>The Calling Navigator Team</p>
      `,
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Grant free access error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});