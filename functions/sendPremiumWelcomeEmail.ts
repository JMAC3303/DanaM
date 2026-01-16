import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();
    
    // Handle automation payload (event, data, old_data)
    const subscriptionData = payload.data || payload;
    const user_id = subscriptionData.user_id;

    if (!user_id) {
      return Response.json({ error: 'Missing user_id' }, { status: 400 });
    }

    // Look up the user to get their email and name
    const user = await base44.asServiceRole.entities.User.get(user_id);
    if (!user) {
      return Response.json({ error: `User not found with ID: ${user_id}` }, { status: 404 });
    }

    const user_email = user.email;
    const firstName = user.full_name ? user.full_name.split(' ')[0] : 'Friend';

    const emailBody = `
      <p>Hello ${firstName},</p>
      
      <p>Welcome to the Premium version of Calling Navigator! Thank you for your subscription.</p>
      
      <h3>Your Premium Membership Includes:</h3>
      <ul>
        <li><strong>Personalized Weekly Emails</strong> - Receive encouragement and insights tailored to your top three callings every week</li>
        <li><strong>Full Access to Your Dashboard</strong> - Track your calling journey, view your complete assessment results, and reflect on your growth</li>
        <li><strong>Advanced Reports</strong> - Download and share your assessment results as professional PDFs</li>
        <li><strong>Extended Resources</strong> - Access deeper biblical insights and spiritual growth materials for your specific calling</li>
        <li><strong>Priority Support</strong> - Get help when you need it</li>
      </ul>
      
      <p>Start exploring your calling journey by visiting your dashboard and setting up your email preferences.</p>
      
      <p>In service together,<br>
      The Calling Navigator Team</p>
    `;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user_email,
      subject: 'Welcome to Calling Navigator Premium!',
      body: emailBody
    });

    return Response.json({ 
      success: true, 
      message: `Welcome email sent to ${user_email}`
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});