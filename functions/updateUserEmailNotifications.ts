import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Verify admin access
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { email, email_notifications_enabled } = await req.json();

    if (!email || email_notifications_enabled === undefined) {
      return Response.json({ error: 'Missing required fields: email, email_notifications_enabled' }, { status: 400 });
    }

    // Use service role to update the user
    const users = await base44.asServiceRole.entities.User.filter({ email });
    
    if (!users || users.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const targetUser = users[0];
    await base44.asServiceRole.entities.User.update(targetUser.id, { 
      email_notifications_enabled 
    });

    return Response.json({ 
      success: true, 
      message: `Email notifications ${email_notifications_enabled ? 'enabled' : 'disabled'} for ${email}` 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});