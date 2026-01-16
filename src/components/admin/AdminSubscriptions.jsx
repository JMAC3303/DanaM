import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, XCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminSubscriptions() {
  const queryClient = useQueryClient();

  const { data: subscriptions, isLoading } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: () => base44.entities.Subscription.list('-created_date')
  });

  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list()
  });

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (subscriptionId) => {
      // In production, this would call Stripe API to cancel subscription
      return await base44.entities.Subscription.update(subscriptionId, {
        status: 'cancelled',
        cancel_at_period_end: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      toast.success('Subscription cancelled');
    },
    onError: () => {
      toast.error('Failed to cancel subscription');
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const getUserEmail = (userId) => {
    const user = users?.find(u => u.id === userId);
    return user?.email || 'Unknown';
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      past_due: 'bg-yellow-100 text-yellow-800',
      trialing: 'bg-blue-100 text-blue-800'
    };
    return <Badge className={variants[status]}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Active Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          {!subscriptions || subscriptions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No subscriptions yet</p>
          ) : (
            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="border rounded-lg p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-semibold">{getUserEmail(sub.user_id)}</p>
                      {getStatusBadge(sub.status)}
                      <Badge variant="outline">{sub.plan_type}</Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Stripe ID: {sub.stripe_subscription_id}</p>
                      {sub.current_period_end && (
                        <p>Renews: {format(new Date(sub.current_period_end), 'MMM d, yyyy')}</p>
                      )}
                      {sub.organization_seats && (
                        <p>Seats: {sub.organization_seats}</p>
                      )}
                      {sub.cancel_at_period_end && (
                        <p className="text-red-600 font-semibold">Will cancel at period end</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {sub.status === 'active' && !sub.cancel_at_period_end && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => cancelSubscriptionMutation.mutate(sub.id)}
                        disabled={cancelSubscriptionMutation.isPending}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}