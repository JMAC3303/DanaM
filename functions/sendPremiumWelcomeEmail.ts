import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req, { requireAuth: false });
    const body = await req.json();
    const { user_id } = body;

    if (!user_id) {
      return Response.json({ error: 'user_id required' }, { status: 400 });
    }

    // Get user details
    const user = await base44.asServiceRole.entities.User.get(user_id);
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate next Monday 8 AM EST
    const now = new Date();
    const nextMonday = new Date(now);
    const daysUntilMonday = (8 - nextMonday.getDay() + 7) % 7;
    nextMonday.setDate(nextMonday.getDate() + (daysUntilMonday === 0 ? 7 : daysUntilMonday));
    nextMonday.setHours(8, 0, 0, 0);

    // Convert to EST
    const estTime = nextMonday.toLocaleString('en-US', { 
      timeZone: 'America/New_York',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Send welcome email
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: 'Welcome to Premium! 🎉 Your Weekly Encouragement Emails Start Soon',
      body: `
        <h2>Welcome to Your Calling Navigator Premium Journey!</h2>
        
        <p>Hi ${user.full_name || 'Friend'},</p>
        
        <p>Thank you for upgrading to Premium! We're thrilled to have you on this deeper journey of discovering and living out your divine design.</p>
        
        <h3>Your Weekly Encouragement Emails Begin:</h3>
        <p><strong>${estTime} EST (Monday)</strong></p>
        
        <p>Each week, you'll receive personalized encouragement emails tailored to your unique calling. These messages will help you:</p>
        <ul>
          <li>💪 Understand your strengths and how to steward them</li>
          <li>🌱 Navigate growth opportunities and tensions</li>
          <li>📖 Explore scripture that speaks to your calling</li>
          <li>🙏 Discover practical ways to live out God's design for you</li>
        </ul>
        
        <h3>You Now Have Access To:</h3>
        <ul>
          <li>✓ Weekly personalized encouragement emails</li>
          <li>✓ Communication Compass insights</li>
          <li>✓ Bible Heroes section</li>
          <li>✓ Personal notes and assessment tracking</li>
          <li>✓ Unlimited reassessments</li>
        </ul>
        
        <p>If you ever need to manage your email preferences, visit your <a href="{{app_url}}/AccountSettings">Account Settings</a>.</p>
        
        <p>God has uniquely designed you for His purposes. We can't wait to walk alongside you on this journey!</p>
        
        <p>Blessings,<br/>The Calling Navigator Team</p>
      `
    });

    // Initialize email tracking - start at week 0 (first email next Monday)
    await base44.asServiceRole.entities.User.update(user_id, {
      current_email_week: 0,
      subscription_paused_at: null,
      subscription_resumed_at: null
    });

    return Response.json({ success: true, message: 'Welcome email sent' });
  } catch (error) {
    console.error('Error sending premium welcome email:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});