import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { subject, body } = await req.json();

    if (!subject || !body) {
      return Response.json({ error: 'Subject and body are required' }, { status: 400 });
    }

    // Send test email to the admin user
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `[TEST] ${subject}`,
      body: body
    });

    return Response.json({ 
      success: true,
      message: `Test email sent to ${user.email}`
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});