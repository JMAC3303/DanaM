import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const now = new Date();
    
    // Find scheduled emails that should be sent
    const scheduledEmails = await base44.asServiceRole.entities.MarketingEmail.filter({
      status: 'scheduled'
    });

    const emailsToSend = scheduledEmails.filter(email => {
      const scheduledTime = new Date(email.scheduled_for);
      return scheduledTime <= now;
    });

    if (emailsToSend.length === 0) {
      return Response.json({ 
        message: 'No emails to send at this time',
        checked: scheduledEmails.length 
      });
    }

    const results = [];

    for (const email of emailsToSend) {
      try {
        // Get all users
        const allUsers = await base44.asServiceRole.entities.User.list('', 1000);
        
        // Get all premium subscriptions
        const premiumSubs = await base44.asServiceRole.entities.Subscription.filter({
          status: 'active'
        });
        const premiumUserIds = new Set(premiumSubs.map(sub => sub.user_id));

        // Filter recipients based on tags
        const recipients = allUsers.filter(u => {
          const isPremium = premiumUserIds.has(u.id);
          const isFree = !isPremium;
          
          if (email.target_tags.includes('premium') && isPremium) return true;
          if (email.target_tags.includes('free') && isFree) return true;
          return false;
        });

        let sentCount = 0;
        const errors = [];

        // Send emails to all recipients
        for (const recipient of recipients) {
          try {
            // Replace placeholders with actual values
            const appUrl = Deno.env.get('APP_URL') || 'https://app.base44.com';
            const firstName = recipient.full_name?.split(' ')[0] || 'Friend';
            
            const personalizedBody = email.body
              .replace(/\{\{app_url\}\}/g, appUrl)
              .replace(/\{\{first_name\}\}/g, firstName);
            
            await base44.integrations.Core.SendEmail({
              to: recipient.email,
              subject: email.subject,
              body: personalizedBody
            });
            sentCount++;
          } catch (error) {
            errors.push({ email: recipient.email, error: error.message });
          }
        }

        // Update the marketing email record
        await base44.asServiceRole.entities.MarketingEmail.update(email.id, {
          status: 'sent',
          sent_at: new Date().toISOString(),
          recipients_count: sentCount
        });

        results.push({
          email_id: email.id,
          subject: email.subject,
          recipients_count: sentCount,
          errors_count: errors.length,
          errors: errors.length > 0 ? errors : undefined
        });

      } catch (error) {
        results.push({
          email_id: email.id,
          subject: email.subject,
          error: error.message
        });
      }
    }

    return Response.json({
      message: `Processed ${emailsToSend.length} scheduled email(s)`,
      results
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});