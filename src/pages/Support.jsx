import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Heart, Lock, CheckCircle, Gift } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function Support() {
  const navigate = useNavigate();
  const [showDonateAgain, setShowDonateAgain] = useState(false);
  const [donationAmount, setDonationAmount] = useState(20);
  const [customAmount, setCustomAmount] = useState('');
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [showBypassForm, setShowBypassForm] = useState(false);
  const [bypassName, setBypassName] = useState('');
  const [bypassReason, setBypassReason] = useState('');
  const [bypassSuccess, setBypassSuccess] = useState(false);
  const [isBypassLoading, setIsBypassLoading] = useState(false);

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['current-user-support'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: activeSubscription } = useQuery({
    queryKey: ['active-subscription-support', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return null;
      const subs = await base44.entities.Subscription.filter(
        { user_id: currentUser.id, status: 'active' },
        '',
        1
      );
      return subs?.[0] || null;
    },
    enabled: !!currentUser,
  });

  const { data: donations = [] } = useQuery({
    queryKey: ['donations-history', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return [];
      return await base44.entities.Donation.filter(
        { user_id: currentUser.id, status: 'completed' },
        '-donated_at',
        20
      );
    },
    enabled: !!currentUser,
  });

  const presets = [10, 20, 50];
  const finalAmount = customAmount ? parseFloat(customAmount) : donationAmount;

  const handleDonate = async () => {
    if (!currentUser) {
      base44.auth.redirectToLogin(createPageUrl('Support'));
      return;
    }
    if (!finalAmount || finalAmount < 1) {
      toast.error('Please enter a valid donation amount.');
      return;
    }
    setIsCheckoutLoading(true);
    try {
      const response = await base44.functions.invoke('createDonationSession', {
        amountDollars: finalAmount,
      });
      if (response.data?.url) {
        window.location.href = response.data.url;
      } else {
        toast.error(response.data?.error || 'Failed to start checkout.');
      }
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  const handleBypassSubmit = async () => {
    if (!bypassName.trim() || !bypassReason.trim()) {
      toast.error('Please fill in your name and reason.');
      return;
    }
    if (!currentUser) {
      base44.auth.redirectToLogin(createPageUrl('Support'));
      return;
    }
    setIsBypassLoading(true);
    try {
      const response = await base44.functions.invoke('grantFreeAccess', {
        name: bypassName,
        reason: bypassReason,
      });
      if (response.data?.success) {
        setBypassSuccess(true);
      } else {
        toast.error(response.data?.error || 'Failed to grant access.');
      }
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsBypassLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  const totalDonated = donations.reduce((sum, d) => sum + (d.amount || 0), 0);

  if (activeSubscription && !showDonateAgain) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-16 px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card className="text-center p-8">
            <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">You have full access!</h2>
            <p className="text-gray-600 mb-6">Thank you for your support. All premium features are permanently unlocked.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button onClick={() => navigate(createPageUrl('Dashboard'))} className="bg-[#1e3a5f] hover:bg-[#2a4c6f]">
                Go to Dashboard
              </Button>
              <Button variant="outline" onClick={() => setShowDonateAgain(true)} className="border-red-400 text-red-500 hover:bg-red-50">
                <Heart className="w-4 h-4 mr-2" />
                Donate Again
              </Button>
            </div>
          </Card>

          {donations.length > 0 && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Gift className="w-5 h-5 text-[#1e3a5f]" />
                <h3 className="font-bold text-gray-900 text-lg">Your Donation History</h3>
              </div>
              <div className="space-y-3">
                {donations.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="text-gray-600 text-sm">
                      {d.donated_at ? format(new Date(d.donated_at), 'MMMM d, yyyy') : 'Unknown date'}
                    </span>
                    <span className="font-semibold text-green-700">${d.amount?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              {donations.length > 1 && (
                <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-200">
                  <span className="font-semibold text-gray-700">Total Donated</span>
                  <span className="font-bold text-[#1e3a5f] text-lg">${totalDonated.toFixed(2)}</span>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    );
  }

  if (bypassSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <Heart className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Granted!</h2>
          <p className="text-gray-600 mb-6">
            We're so glad you're here. All features are now unlocked. Go discover your God-given calling!
          </p>
          <Button onClick={() => navigate(createPageUrl('Dashboard'))} className="bg-[#1e3a5f] hover:bg-[#2a4c6f] w-full">
            Go to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-16 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <Heart className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-[#1e3a5f] mb-4">Unlock Full Access</h1>
          <p className="text-gray-700 text-lg leading-relaxed">
            Calling Navigator exists to help people discover and walk in their God-given design.
            Keeping this tool available — with servers, development, and ongoing support — does
            involve real costs.
          </p>
          <p className="text-gray-700 text-lg leading-relaxed mt-4">
            If this tool has been meaningful to you, a one-time contribution of <strong>$20 or more</strong> helps
            us keep it freely available for others who need it. No subscriptions, no recurring charges —
            just a one-time gift that unlocks everything, permanently.
          </p>
        </div>

        {!showBypassForm ? (
          <Card className="shadow-xl border-2 border-[#1e3a5f]">
            <CardContent className="pt-8 pb-8 space-y-6">

              {/* Preset amounts */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Choose an amount:</p>
                <div className="flex gap-3 flex-wrap">
                  {presets.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => { setDonationAmount(amt); setCustomAmount(''); }}
                      className={`px-6 py-3 rounded-lg border-2 font-semibold transition-all ${
                        !customAmount && donationAmount === amt
                          ? 'bg-[#1e3a5f] text-white border-[#1e3a5f]'
                          : 'bg-white text-[#1e3a5f] border-[#1e3a5f] hover:bg-[#f0f6ff]'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                  <div className="flex items-center border-2 border-gray-300 rounded-lg px-3 flex-1 min-w-[120px]">
                    <span className="text-gray-500 mr-1">$</span>
                    <input
                      type="number"
                      min="1"
                      placeholder="Other"
                      value={customAmount}
                      onChange={(e) => { setCustomAmount(e.target.value); }}
                      className="w-full outline-none text-gray-900 font-semibold bg-transparent py-3"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 text-sm text-gray-600 space-y-1">
                <p>✓ One-time contribution — no recurring charges</p>
                <p>✓ Permanent full access, forever</p>
                <p>✓ Secure payment via Stripe</p>
              </div>

              {!currentUser ? (
                <Button
                  onClick={() => base44.auth.redirectToLogin(createPageUrl('Support'))}
                  className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-6 text-lg"
                >
                  Sign In to Continue
                </Button>
              ) : (
                <Button
                  onClick={handleDonate}
                  disabled={isCheckoutLoading || !finalAmount || finalAmount < 1}
                  className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-6 text-lg"
                >
                  {isCheckoutLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    <>
                      <Heart className="w-5 h-5 mr-2" />
                      Support with ${finalAmount || '—'}
                    </>
                  )}
                </Button>
              )}

              <div className="text-center">
                <button
                  onClick={() => setShowBypassForm(true)}
                  className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-2"
                >
                  I'm a student, ministry worker, or can't afford a donation right now
                </button>
              </div>

            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl border-2 border-gray-200">
            <CardContent className="pt-8 pb-8 space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-[#1e3a5f] mb-2">No Worries — We Mean It</h2>
                <p className="text-gray-600 leading-relaxed">
                  We never want finances to stand between someone and discovering their calling.
                  Fill out a quick form below and we'll unlock everything for you right away.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Your Name</label>
                  <Input
                    placeholder="First and last name"
                    value={bypassName}
                    onChange={(e) => setBypassName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Tell us a little about yourself
                  </label>
                  <Textarea
                    placeholder="E.g., I'm a seminary student, a volunteer ministry worker, a missionary..."
                    value={bypassReason}
                    onChange={(e) => setBypassReason(e.target.value)}
                    className="h-28"
                  />
                </div>
              </div>

              {!currentUser ? (
                <Button
                  onClick={() => base44.auth.redirectToLogin(createPageUrl('Support'))}
                  className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-5"
                >
                  Sign In to Continue
                </Button>
              ) : (
                <Button
                  onClick={handleBypassSubmit}
                  disabled={isBypassLoading || !bypassName.trim() || !bypassReason.trim()}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-5 text-lg"
                >
                  {isBypassLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Unlock Full Access
                    </>
                  )}
                </Button>
              )}

              <div className="text-center">
                <button
                  onClick={() => setShowBypassForm(false)}
                  className="text-sm text-gray-400 hover:text-gray-600"
                >
                  ← Back to donation options
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        <p className="text-center text-xs text-gray-400 mt-6">
          By continuing, you agree to our{' '}
          <Link to={createPageUrl('TermsOfService')} className="underline hover:text-gray-600">Terms of Service</Link>.
        </p>
      </div>
    </div>
  );
}