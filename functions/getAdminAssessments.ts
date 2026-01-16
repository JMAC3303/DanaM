import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Use service role to bypass RLS and get all assessments with no limit
    const assessments = await base44.asServiceRole.entities.Assessment.list('', 1000);
    
    // Log first assessment to check structure
    if (assessments?.length > 0) {
      console.log('Sample assessment:', JSON.stringify(assessments[0], null, 2));
    }

    return Response.json({ assessments, count: assessments?.length || 0 });
  } catch (error) {
    console.error('Error fetching admin assessments:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});