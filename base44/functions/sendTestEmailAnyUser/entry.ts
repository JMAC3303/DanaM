import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Verify admin access
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { email, calling_number, week_number } = await req.json();

    if (!email || !calling_number || !week_number) {
      return Response.json({ error: 'Missing required fields: email, calling_number, week_number' }, { status: 400 });
    }

    // Look up the user by email
    const users = await base44.asServiceRole.entities.User.filter({ email });
    
    if (!users || users.length === 0) {
      return Response.json({ error: `User not found with email: ${email}` }, { status: 404 });
    }

    const targetUser = users[0];
    const firstName = targetUser.full_name ? targetUser.full_name.split(' ')[0] : 'Friend';

    // Get the email campaign
    const campaigns = await base44.asServiceRole.entities.EmailCampaign.filter({
      calling_number,
      week_number
    });

    if (!campaigns || campaigns.length === 0) {
      return Response.json({ error: `Email campaign not found for calling ${calling_number}, week ${week_number}` }, { status: 404 });
    }

    const campaign = campaigns[0];
    const personalizedBody = campaign.body.replace(/\[first_name\]/g, firstName);

    // Send the email
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: campaign.subject,
      body: personalizedBody
    });

    // Log the sent email
    await base44.asServiceRole.entities.SentEmail.create({
      user_email: email,
      campaign_id: campaign.id,
      calling_number,
      week_number,
      subject: campaign.subject,
      body: personalizedBody,
      sent_at: new Date().toISOString()
    });

    return Response.json({ 
      success: true, 
      message: `Test email sent to ${email} (${firstName})`,
      campaign: {
        calling: calling_number,
        week: week_number,
        subject: campaign.subject
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});