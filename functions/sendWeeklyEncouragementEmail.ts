import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Fetch all active premium subscriptions
    const subscriptions = await base44.asServiceRole.entities.Subscription.filter(
      { status: 'active', plan_type: 'premium' },
      '',
      1000
    );

    // Also fetch all admin users (they get premium benefits)
    const adminUsers = await base44.asServiceRole.entities.User.filter(
      { role: 'admin' },
      '',
      100
    );

    // Combine premium subscribers and admins
    const userIdsFromSubs = (subscriptions || []).map(s => s.user_id);
    const adminUserIds = (adminUsers || []).map(u => u.id);
    const allEligibleUserIds = [...new Set([...userIdsFromSubs, ...adminUserIds])];

    if (allEligibleUserIds.length === 0) {
      return Response.json({ success: true, message: 'No eligible users' });
    }

    let successCount = 0;
    let failureCount = 0;

    for (const userId of allEligibleUserIds) {
      try {
        // Get user
        const users = await base44.asServiceRole.entities.User.filter(
          { id: userId },
          '',
          1
        );

        if (!users || users.length === 0) {
          failureCount++;
          continue;
        }

        const user = users[0];

        // Get user's latest completed assessment using direct API call to bypass RLS
        const assessmentResponse = await fetch(
          `https://api.base44.com/apps/${Deno.env.get('BASE44_APP_ID')}/entities/Assessment/records?filters=${encodeURIComponent(JSON.stringify({ created_by: user.email, status: 'completed' }))}&sort=-created_date&limit=1`,
          {
            headers: {
              'Authorization': `Bearer ${Deno.env.get('BASE44_SERVICE_ROLE_KEY')}`,
              'Content-Type': 'application/json'
            }
          }
        );
        
        if (!assessmentResponse.ok) {
          console.log(`Failed to fetch assessments for ${user.email}: ${assessmentResponse.status}`);
          failureCount++;
          continue;
        }
        
        const userAssessments = await assessmentResponse.json();
        console.log(`Found ${userAssessments?.length || 0} completed assessments for ${user.email}`);

        if (!userAssessments || userAssessments.length === 0) {
          console.log(`No assessment found for user ${user.email}`);
          failureCount++;
          continue;
        }

        const assessment = userAssessments[0];
        
        if (!assessment.results || !assessment.results.top_three || !assessment.results.top_three[0]) {
          console.log(`Assessment found but no valid results for user ${user.email}`);
          failureCount++;
          continue;
        }
        const primaryCallingNumber = assessment.results.top_three[0];

        // Check if primary calling has changed - if so, reset to week 1
        const lastPrimaryCalling = user.last_primary_calling;
        let nextWeek;
        
        if (lastPrimaryCalling !== primaryCallingNumber) {
          // Primary calling changed - reset to week 1
          console.log(`Primary calling changed for ${user.email} from ${lastPrimaryCalling} to ${primaryCallingNumber}, resetting to week 1`);
          nextWeek = 1;
        } else {
          // Same calling - continue from current week
          const currentWeek = user.current_email_week || 0;
          nextWeek = currentWeek === 0 ? 1 : (currentWeek > 52 ? 1 : currentWeek);
        }

        console.log(`Processing user ${user.email} - Week ${nextWeek}, Calling: ${primaryCallingNumber}`);

        // Get the email campaign for this calling and week
        const campaigns = await base44.asServiceRole.entities.EmailCampaign.filter(
          {
            calling_number: primaryCallingNumber,
            week_number: nextWeek,
            is_active: true
          },
          '',
          1
        );

        if (!campaigns || campaigns.length === 0) {
          console.log(`No campaign found for calling ${primaryCallingNumber}, week ${nextWeek}`);
          failureCount++;
          continue;
        }

        const campaign = campaigns[0];

        // Send the email
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user.email,
          subject: campaign.subject,
          body: campaign.body
        });

        // Record sent email
        await base44.asServiceRole.entities.SentEmail.create({
          user_email: user.email,
          campaign_id: campaign.id,
          calling_number: primaryCallingNumber,
          week_number: nextWeek,
          subject: campaign.subject,
          body: campaign.body,
          sent_at: new Date().toISOString()
        });

        // Update user's email progress and last primary calling
        const newWeek = nextWeek + 1;
        await base44.asServiceRole.entities.User.update(user.id, {
          current_email_week: newWeek > 52 ? 1 : newWeek,
          last_email_sent_at: new Date().toISOString(),
          last_primary_calling: primaryCallingNumber
        });

        successCount++;
      } catch (error) {
        console.error(`Error processing subscription ${subscription.id}:`, error.message);
        failureCount++;
      }
    }

    return Response.json({
      success: true,
      message: `Sent ${successCount} emails, ${failureCount} failures`,
      successCount,
      failureCount
    });
  } catch (error) {
    console.error('Error in sendWeeklyEncouragementEmail:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});