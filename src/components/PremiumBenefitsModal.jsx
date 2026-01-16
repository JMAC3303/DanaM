import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Zap } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function PremiumBenefitsModal({ open, onOpenChange }) {
  const { data: activePromotion } = useQuery({
    queryKey: ['active-promotion-modal'],
    queryFn: async () => {
      const promotions = await base44.entities.Coupon.filter({ is_promotion: true, is_active: true });
      const now = new Date();
      return promotions?.find(p => 
        new Date(p.promotion_start_date) <= now && new Date(p.promotion_end_date) >= now
      ) || null;
    },
    enabled: open
  });

  const basePrice = 9.99;
  const promoPrice = activePromotion ? (() => {
    if (activePromotion.discount_type === 'percent') {
      return (basePrice * (1 - activePromotion.discount_value / 100)).toFixed(2);
    } else {
      return Math.max(0, basePrice - activePromotion.discount_value).toFixed(2);
    }
  })() : null;

  const benefits = [
    'Unlimited reassessments every 6 months',
    'Weekly personalized encouragement emails',
    'Communication Compass insights',
    'Bible Heroes section with spiritual figures',
    'Personal notes and assessment tracking',
    'Advanced spiritual growth resources'
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Unlock Premium Features
          </DialogTitle>
          <DialogDescription>
            Take your calling discovery deeper with premium access
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-gray-700 font-medium">Premium includes:</p>
          <ul className="space-y-2">
            {benefits.map((benefit, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            {promoPrice ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400 line-through">${basePrice.toFixed(2)}</span>
                  <span className="text-2xl font-bold text-green-600">${promoPrice}</span>
                  <span className="text-sm text-gray-600">/month</span>
                </div>
                <p className="text-xs text-green-600 font-semibold mt-2">Limited time offer!</p>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-blue-900">${basePrice.toFixed(2)}</span>
                <span className="text-sm text-gray-600">/month</span>
              </div>
            )}
            <p className="text-xs text-blue-700 font-semibold mt-2">
              Unlimited access to all premium features and spiritual growth resources
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Maybe Later
          </Button>
          <Button 
            onClick={() => window.location.href = createPageUrl('Pricing')}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            View Pricing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}