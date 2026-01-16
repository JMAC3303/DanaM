import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function PaymentSuccess() {
  const navigate = useNavigate();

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