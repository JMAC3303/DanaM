import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

export default function Checkout() {
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);

  const basePrice = 99;

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['current-user-checkout'],
    queryFn: () => base44.auth.me()
  });

  const { data: activePromotion } = useQuery({
    queryKey: ['active-promotion-checkout'],
    queryFn: async () => {
      try {
        const promotions = await base44.entities.Coupon.filter({ is_promotion: true, is_active: true }, '', 100);
        if (!promotions || promotions.length === 0) return null;
        
        const now = new Date();
        const validPromo = promotions.find(p => {
          if (!p.promotion_start_date || !p.promotion_end_date) return false;
          return new Date(p.promotion_start_date) <= now && new Date(p.promotion_end_date) >= now;
        });
        return validPromo || null;
      } catch (error) {
        console.error('Error fetching active promotion:', error);
        return null;
      }
    }
  });

  // Autofill active promotion on load
  React.useEffect(() => {
    if (activePromotion && !appliedCoupon) {
      setCouponCode(activePromotion.code);
      validateCouponMutation.mutate(activePromotion.code);
    }
  }, [activePromotion]);

  const validateCouponMutation = useMutation({
    mutationFn: async (code) => {
      const response = await base44.functions.invoke('validateCoupon', { coupon_code: code });
      return response.data;
    },
    onSuccess: (coupon) => {
      if (!coupon.valid) {
        toast.error('Coupon code not valid or expired.');
        setCouponCode('');
        return;
      }

      setAppliedCoupon({ ...coupon, code: couponCode.toUpperCase() });
      
      let discount = 0;
      if (coupon.discount_type === 'percent') {
        discount = (basePrice * coupon.discount_value) / 100;
      } else {
        discount = coupon.discount_value;
      }
      setDiscountAmount(Math.min(discount, basePrice));
      toast.success('Coupon applied successfully!');
      setCouponCode('');
    },
    onError: () => {
      toast.error('Failed to validate coupon');
      setCouponCode('');
    }
  });

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    validateCouponMutation.mutate(couponCode.toUpperCase());
  };

  const handleClearCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
  };

  const handleCheckout = async () => {
    if (!currentUser) {
      navigate(createPageUrl('Home'));
      return;
    }

    setIsCheckoutLoading(true);
    try {
      // If final price is $0, create free subscription directly
      if (finalPrice === 0) {
        const response = await base44.functions.invoke('createFreeSubscription');
        
        if (response.data.success) {
          toast.success('Welcome to Premium!');
          navigate(createPageUrl('PaymentSuccess'));
        } else {
          toast.error(response.data.error || 'Failed to activate subscription');
        }
      } else {
        // Otherwise, go through Stripe checkout
        const response = await base44.functions.invoke('createCheckoutSession', {
          couponCode: appliedCoupon?.code || null,
          planType: 'premium'
        });

        if (response.data.url) {
          window.location.href = response.data.url;
        } else if (response.data.error) {
          toast.error(response.data.error);
        } else {
          toast.error('Failed to start checkout');
        }
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.error || 'Failed to start checkout. Please try again.');
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">You need to be signed in to proceed with checkout.</p>
            <Button
              onClick={() => base44.auth.redirectToLogin()}
              className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f]"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const finalPrice = Math.max(basePrice - discountAmount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Upgrade to Premium</h1>
          <p className="text-gray-600">Start your annual subscription today</p>
        </div>

        <Card className="shadow-lg border-2 border-[#1e3a5f]">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="border-t pt-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Premium Plan (Annual)</span>
                  <span className="font-semibold">${basePrice.toFixed(2)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-600">
                    <span>{appliedCoupon.discount_type === 'percent' ? `${appliedCoupon.discount_value}% off` : `$${appliedCoupon.discount_value.toFixed(2)} off`}</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-4 flex justify-between text-lg font-bold">
                  <span>Total (Annual)</span>
                  <span>${finalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-900">Have a coupon code?</label>
              <div className="flex gap-2">
                <Input
                   placeholder="Enter coupon code"
                   value={couponCode}
                   onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                   disabled={validateCouponMutation.isPending}
                   className="flex-1"
                 />
                {appliedCoupon ? (
                  <Button
                   onClick={handleClearCoupon}
                   variant="outline"
                   className="text-red-600 hover:bg-red-50"
                 >
                   Remove
                 </Button>
                ) : (
                  <Button
                   onClick={handleApplyCoupon}
                   disabled={validateCouponMutation.isPending || !couponCode}
                   variant="outline"
                 >
                   {validateCouponMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                 </Button>
                )}
              </div>
              {appliedCoupon && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">
                    ✓ Coupon "{appliedCoupon.code}" applied
                  </p>
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm text-gray-600">
              <p>✓ Cancel anytime</p>
              <p>✓ 30-day money-back guarantee</p>
              <p>✓ Secure payment with Stripe</p>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={isCheckoutLoading}
              className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-6 text-lg disabled:opacity-50"
            >
              {isCheckoutLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Continue to Payment'}
            </Button>

            <p className="text-xs text-gray-500 text-center">
              By completing this purchase, you agree to our{' '}
              <Link to={createPageUrl('TermsOfService')} className="text-blue-600 hover:underline">
                Terms of Service
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}