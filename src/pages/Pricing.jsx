import React, { useState, useMemo } from 'react';
import { Check, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

export default function Pricing() {
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [userCoupon, setUserCoupon] = useState(null);

  const { data: currentUser } = useQuery({
    queryKey: ['current-user-pricing'],
    queryFn: () => base44.auth.me().catch(() => null)
  });

  const { data: activePromotion } = useQuery({
    queryKey: ['active-promotion'],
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

  const validateCouponMutation = useMutation({
    mutationFn: async (code) => {
      const response = await base44.functions.invoke('validateCoupon', { coupon_code: code });
      return response.data;
    },
    onSuccess: (data) => {
      setUserCoupon(data);
      toast.success('Coupon applied!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Invalid coupon code');
      setUserCoupon(null);
    }
  });

  const handleApplyCoupon = () => {
    if (couponCode.trim()) {
      validateCouponMutation.mutate(couponCode.trim());
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setUserCoupon(null);
  };

  const calculateDiscount = (coupon) => {
    const basePrice = 9.99;
    if (coupon.discount_type === 'percent') {
      return (basePrice * (1 - coupon.discount_value / 100)).toFixed(2);
    } else {
      return Math.max(0, basePrice - coupon.discount_value).toFixed(2);
    }
  };

  // Determine best coupon to apply
  const appliedCoupon = useMemo(() => {
    if (!userCoupon && !activePromotion) return null;
    
    if (userCoupon && activePromotion) {
      const userPrice = parseFloat(calculateDiscount(userCoupon));
      const promoPrice = parseFloat(calculateDiscount(activePromotion));
      return userPrice < promoPrice ? userCoupon : activePromotion;
    }
    
    return userCoupon || activePromotion;
  }, [userCoupon, activePromotion]);

  const handleSelectPremium = () => {
    if (!currentUser) {
      base44.auth.redirectToLogin();
    } else {
      navigate(createPageUrl('Checkout'));
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for getting started',
      features: [
        { text: 'Divine Design Assessment (1 total)', included: true },
        { text: 'Assessment Notes & Journaling', included: true },
        { text: 'Personalized Results Report', included: true },
        { text: 'Basic Email Support', included: true },
        { text: 'Encouragement Email Series', included: false },
        { text: 'Peer Assessment Tools', included: false },
        { text: 'Group Management', included: false },
        { text: 'Premium Content & Resources', included: false },
        { text: 'Priority Support', included: false }
      ],
      cta: 'Get Started',
      ctaAction: () => navigate(createPageUrl('Assessment')),
      highlight: false
    },
    {
      name: 'Premium',
      price: '$9.99',
      originalPrice: '$9.99',
      promoPrice: appliedCoupon ? calculateDiscount(appliedCoupon) : null,
      period: '/month',
      description: 'For individuals seeking deeper discovery',
      features: [
        { text: 'Divine Design Assessment (1 every 6 months)', included: true },
        { text: 'Retake Anytime If Not Relaxed', included: true },
        { text: 'Assessment Notes & Journaling', included: true },
        { text: 'Personalized Results Report', included: true },
        { text: 'Encouragement Email Series (1/week for 52 weeks)', included: true },
        { text: 'Basic Email Support', included: true },
        { text: 'Peer Assessment Tools', included: false },
        { text: 'Group Management', included: false },
        { text: 'Premium Content & Resources', included: true },
        { text: 'Priority Support', included: false }
      ],
      cta: 'Start Premium',
      ctaAction: handleSelectPremium,
      highlight: true
    },
    {
      name: 'Ministry/Church/Organization',
      price: 'Custom',
      description: 'For team and group discipleship',
      features: [
        { text: 'Divine Design Assessment', included: true },
        { text: 'Personalized Results Report', included: true },
        { text: 'Encouragement Email Series (1/week for 52 weeks)', included: true },
        { text: 'Peer Assessment Tools', included: true },
        { text: 'Group Management', included: true },
        { text: 'Unlimited Group Seats', included: true },
        { text: 'Premium Content & Resources', included: true },
        { text: 'Priority Support & Onboarding', included: true }
      ],
      cta: 'Coming Soon',
      ctaAction: null,
      highlight: false,
      comingSoon: true
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose the plan that best fits your journey of discovering your calling
          </p>
        </div>

        {/* Coupon Input */}
        <div className="max-w-md mx-auto mb-12 bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          {activePromotion && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs text-green-800 font-semibold">✓ Promotional offer automatically applied</p>
            </div>
          )}
          <label className="block text-sm font-semibold text-gray-900 mb-2">
            Have a different coupon code?
          </label>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={validateCouponMutation.isPending}
              className="flex-1"
            />
            {userCoupon ? (
              <Button
                onClick={handleRemoveCoupon}
                variant="outline"
                className="text-red-600 hover:bg-red-50"
              >
                Remove
              </Button>
            ) : (
              <Button
                onClick={handleApplyCoupon}
                disabled={!couponCode.trim() || validateCouponMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {validateCouponMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Apply'
                )}
              </Button>
            )}
          </div>
          {userCoupon && (
            <p className="text-xs text-green-600 font-semibold mt-2">✓ Your coupon applied (better than promotion)</p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`relative ${plan.highlight ? 'md:scale-105' : ''}`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-[#1e3a5f] text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </div>
              )}
              <Card className={`h-full flex flex-col ${plan.highlight ? 'border-[#1e3a5f] border-2 shadow-xl' : 'border-gray-200'}`}>
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <p className="text-gray-600 text-sm mt-2">{plan.description}</p>
                  <div className="mt-4">
                    {plan.promoPrice ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xl line-through text-gray-400">${plan.originalPrice}</span>
                          <span className="text-4xl font-bold text-green-600">${plan.promoPrice}</span>
                          <span className="text-gray-600 ml-2">{plan.period}</span>
                        </div>
                        <p className="text-xs text-green-600 font-semibold">Limited time offer!</p>
                      </div>
                    ) : (
                      <>
                        <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                        {plan.period && <span className="text-gray-600 ml-2">{plan.period}</span>}
                      </>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                  <Button
                    onClick={plan.ctaAction}
                    disabled={plan.comingSoon}
                    className={`w-full mb-8 ${
                      plan.highlight
                        ? 'bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                    }`}
                  >
                    {plan.cta}
                  </Button>

                  <div className="space-y-3 flex-grow">
                    {plan.features.map((feature, fidx) => (
                      <div key={fidx} className="flex items-start gap-3">
                        {feature.included ? (
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={feature.included ? 'text-gray-900' : 'text-gray-400'}>
                          {feature.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-white rounded-lg border border-gray-200 p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I cancel anytime?</h3>
              <p className="text-gray-600">Yes, you can cancel your subscription at any time with no penalties.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Do you offer refunds?</h3>
              <p className="text-gray-600">Yes, we offer a 30-day money-back guarantee on all Premium subscriptions.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600">We accept all major credit cards and payment methods through Stripe.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}