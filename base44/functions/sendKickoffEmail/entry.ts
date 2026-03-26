import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { assessmentId } = await req.json();

    // Fetch the assessment
    const assessments = await base44.entities.Assessment.filter({ id: assessmentId });
    if (!assessments || assessments.length === 0) {
      return Response.json({ error: 'Assessment not found' }, { status: 404 });
    }

    const assessment = assessments[0];
    if (!assessment.results || !assessment.results.top_three) {
      return Response.json({ error: 'Assessment has no results' }, { status: 400 });
    }

    const primaryCalling = assessment.results.top_three[0];

    // Get the user who created this assessment
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 401 });
    }

    // Check if user is a premium subscriber
    const subscriptions = await base44.asServiceRole.entities.Subscription.filter({
      user_id: user.id,
      status: 'active'
    });
    const isPremium = subscriptions && subscriptions.length > 0;

    // Fetch the appropriate kickoff email
    const recipientType = isPremium ? 'premium' : 'non_premium';
    const kickoffEmails = await base44.asServiceRole.entities.KickoffEmail.filter({
      calling_number: primaryCalling,
      recipient_type: recipientType,
      is_active: true
    });

    if (!kickoffEmails || kickoffEmails.length === 0) {
      return Response.json({ error: 'No active kickoff email found' }, { status: 404 });
    }

    const kickoffEmail = kickoffEmails[0];

    // Get email settings for footer
    const emailSettings = await base44.asServiceRole.entities.EmailSettings.list();
    const settings = emailSettings && emailSettings.length > 0 ? emailSettings[0] : null;
    const appUrl = Deno.env.get('APP_URL') || 'https://app.example.com';
    const footer = settings?.footer_template?.replace('{{app_url}}', appUrl) || '';

    // Prepare email body with footer
    const fullBody = `${kickoffEmail.body}${footer}`;

    // Send the email
    const sendResult = await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: kickoffEmail.subject,
      body: fullBody
    });

    // Log the sent email
    await base44.asServiceRole.entities.SentEmail.create({
      user_email: user.email,
      campaign_id: kickoffEmail.id,
      calling_number: primaryCalling,
      week_number: 0,
      subject: kickoffEmail.subject,
      body: fullBody,
      sent_at: new Date().toISOString()
    });

    return Response.json({ success: true, sent_to: user.email });
  } catch (error) {
    console.error('Error sending kickoff email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});