import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function PaymentCancel() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-lg border-2 border-yellow-200">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <XCircle className="w-16 h-16 text-yellow-600" />
          </div>
          <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <div className="space-y-2">
            <p className="text-gray-700 font-medium">You cancelled the checkout</p>
            <p className="text-gray-600 text-sm">No charges have been made to your account.</p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-900">
              You can try again anytime or contact support if you have questions.
            </p>
          </div>

          <Button
            onClick={() => navigate(createPageUrl('Home'))}
            className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white py-6"
          >
            Return to Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}