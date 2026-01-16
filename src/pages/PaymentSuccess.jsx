import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [error, setError] = useState(null);

  useEffect(() => {
    const verifySession = async () => {
      try {
        // Stripe redirects with session_id in query params (?session_id=...)
        // This page calls verifyCheckoutSession backend function via base44.functions.invoke()
        // which automatically injects Base44-App-Id header
        const sessionId = searchParams.get('session_id');
        
        if (!sessionId) {
          setStatus('error');
          setError('No session ID found');
          return;
        }

        // Use base44.functions.invoke() to send POST request with sessionId in body
        // This automatically injects Base44-App-Id header
        const { data } = await base44.functions.invoke('verifyCheckoutSession', {
          sessionId,
        });

        if (response.data.success) {
          setStatus('success');
        } else {
          setStatus('error');
          setError(response.data.error || 'Failed to verify payment');
        }
      } catch (err) {
        setStatus('error');
        setError(err.message || 'An error occurred during verification');
      }
    };

    verifySession();
  }, [searchParams]);

  if (status === 'verifying') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full shadow-lg">
          <CardContent className="p-12 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Verifying your payment...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full shadow-lg border-2 border-red-200">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <AlertCircle className="w-16 h-16 text-red-600" />
            </div>
            <CardTitle className="text-2xl">Payment Verification Failed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <p className="text-gray-700">{error}</p>
            <Button
              onClick={() => navigate(createPageUrl('Pricing'))}
              className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-6"
            >
              Return to Pricing
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-lg border-2 border-green-200">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="w-16 h-16 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <div className="space-y-2">
            <p className="text-gray-700 font-medium">Thank you for upgrading to Premium</p>
            <p className="text-gray-600 text-sm">Your subscription is now active and your subscription details are being set up.</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              Your account will be fully activated within a few moments. You can now access all premium features!
            </p>
          </div>

          <Button
            onClick={() => navigate(createPageUrl('Dashboard'))}
            className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-6"
          >
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}