import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const body = await req.json();
    const { coupon_code } = body;

    if (!coupon_code) {
      return Response.json({ error: 'Coupon code required' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req, { requireAuth: false });

    // Find the coupon
    const coupons = await base44.asServiceRole.entities.Coupon.filter(
      { code: coupon_code.toUpperCase() },
      '',
      1
    );

    if (!coupons || coupons.length === 0) {
      return Response.json({ error: 'Coupon not found' }, { status: 404 });
    }

    const coupon = coupons[0];

    // Check if coupon is active
    if (!coupon.is_active) {
      return Response.json({ error: 'This coupon is no longer active' }, { status: 400 });
    }

    // Check if coupon has expired
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return Response.json({ error: 'This coupon has expired' }, { status: 400 });
    }

    // Check usage limits
    if (coupon.usage_limit_type === 'single_use' && coupon.times_used >= 1) {
      return Response.json({ error: 'This coupon has already been used' }, { status: 400 });
    }

    if (coupon.usage_limit_type === 'multiple_use' && coupon.usage_limit && coupon.times_used >= coupon.usage_limit) {
      return Response.json({ error: 'This coupon usage limit has been reached' }, { status: 400 });
    }

    // Return valid coupon details
    return Response.json({
      valid: true,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      description: coupon.description
    });
  } catch (error) {
    console.error('Error validating coupon:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});