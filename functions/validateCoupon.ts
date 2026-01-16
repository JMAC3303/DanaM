import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { code } = await req.json();

    if (!code) {
      return Response.json({ valid: false, message: 'Coupon code is required' }, { status: 400 });
    }

    // Fetch coupon from database
    const coupons = await base44.asServiceRole.entities.Coupon.filter({ code: code.toUpperCase() }, '', 1);
    
    if (!coupons || coupons.length === 0) {
      return Response.json({ valid: false, message: 'Coupon code not found' });
    }

    const coupon = coupons[0];

    // Check if coupon is active
    if (!coupon.is_active) {
      return Response.json({ valid: false, message: 'This coupon is no longer active' });
    }

    // Check expiration
    if (coupon.expires_at) {
      const expirationDate = new Date(coupon.expires_at);
      if (new Date() > expirationDate) {
        return Response.json({ valid: false, message: 'This coupon has expired' });
      }
    }

    // Check usage limits
    if (coupon.usage_limit_type === 'single_use' && coupon.times_used >= 1) {
      return Response.json({ valid: false, message: 'This coupon has already been used' });
    }

    if (coupon.usage_limit_type === 'multiple_use' && coupon.times_used >= coupon.usage_limit) {
      return Response.json({ valid: false, message: 'This coupon usage limit has been reached' });
    }

    return Response.json({
      valid: true,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      description: coupon.description
    });
  } catch (error) {
    return Response.json({ error: error.message, valid: false }, { status: 500 });
  }
});