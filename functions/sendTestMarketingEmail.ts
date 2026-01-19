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

    // Replace placeholders with test values
    const appUrl = Deno.env.get('APP_URL') || 'https://app.base44.com';
    const firstName = user.full_name?.split(' ')[0] || 'Admin';
    
    const personalizedBody = body
      .replace(/\{\{app_url\}\}/g, appUrl)
      .replace(/\{\{first_name\}\}/g, firstName);

    // Send test email to the admin user
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `[TEST] ${subject}`,
      body: personalizedBody
    });

    return Response.json({ 
      success: true,
      message: `Test email sent to ${user.email}`
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});