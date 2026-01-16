import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { subject, body } = await req.json();

    // Get the current user (admin)
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 401 });
    }

    // Get email settings for footer
    const emailSettings = await base44.asServiceRole.entities.EmailSettings.list();
    const settings = emailSettings && emailSettings.length > 0 ? emailSettings[0] : null;
    const appUrl = Deno.env.get('APP_URL') || 'https://app.example.com';
    const footer = settings?.footer_template?.replace('{{app_url}}', appUrl) || '';

    // Prepare email body with footer
    const fullBody = `${body}${footer}`;

    // Send the test email
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: `[TEST] ${subject}`,
      body: fullBody
    });

    // Log the test email
    await base44.asServiceRole.entities.SentEmail.create({
      user_email: user.email,
      campaign_id: null,
      calling_number: null,
      week_number: null,
      subject: `[TEST] ${subject}`,
      body: fullBody,
      sent_at: new Date().toISOString()
    });

    return Response.json({ success: true, sent_to: user.email });
  } catch (error) {
    console.error('Error sending test kickoff email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});