import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Users, DollarSign, TrendingUp, UserPlus, Calendar, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, parseISO, format } from 'date-fns';

export default function AdminAnalytics() {
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedSubscriptions, setSelectedSubscriptions] = useState([]);
  const [deleteNote, setDeleteNote] = useState('');
  const queryClient = useQueryClient();

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list()
  });

  const { data: subscriptions, isLoading: loadingSubs } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: () => base44.entities.Subscription.list()
  });

  const { data: assessments, isLoading: loadingAssessments } = useQuery({
    queryKey: ['admin-assessments'],
    queryFn: () => base44.entities.Assessment.list()
  });

  if (loadingUsers || loadingSubs || loadingAssessments) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const yearStart = startOfYear(now);
  const yearEnd = endOfYear(now);

  // Filter subscriptions based on date range
  const filterSubscriptionsByDate = (sub) => {
    if (!sub.current_period_start) return false;
    
    const subDate = parseISO(sub.current_period_start);
    
    if (dateFilter === 'month') {
      return isWithinInterval(subDate, { start: monthStart, end: monthEnd });
    } else if (dateFilter === 'year') {
      return isWithinInterval(subDate, { start: yearStart, end: yearEnd });
    }
    return true; // 'all'
  };

  // Only count premium/organizational subscriptions that are truly active (not cancelled or pending cancellation)
  const paidSubscriptions = (subscriptions || []).filter(s => 
    s.status === 'active' && 
    !s.cancel_at_period_end &&
    s.plan_type !== 'free' && 
    (s.plan_type === 'premium' || s.plan_type === 'organizational')
  );

  const filteredPaidSubs = paidSubscriptions.filter(filterSubscriptionsByDate);

  const totalUsers = users?.length || 0;
  const activeSubscriptions = paidSubscriptions.length;
  const completedAssessments = assessments?.filter(a => a.status === 'completed').length || 0;
  
  // Calculate revenue: $99/year for premium, price varies for organizational
  const calculateRevenue = () => {
    return filteredPaidSubs.reduce((total, sub) => {
      if (sub.plan_type === 'premium') {
        return total + 99; // $99/year
      } else if (sub.plan_type === 'organizational') {
        // Could calculate based on seats, but for now use $99 baseline
        return total + 99;
      }
      return total;
    }, 0);
  };

  const totalRevenue = calculateRevenue();

  // Calculate calling distribution
  const callingDistribution = {};
  assessments?.filter(a => a.status === 'completed').forEach(assessment => {
    const primary = assessment.results?.top_three?.[0];
    if (primary) {
      callingDistribution[primary] = (callingDistribution[primary] || 0) + 1;
    }
  });

  const chartData = Object.entries(callingDistribution).map(([calling, count]) => ({
    calling: `Calling ${calling}`,
    count
  }));

  const deleteSubscriptionsMutation = useMutation({
    mutationFn: async (ids) => {
      await Promise.all(ids.map(id => base44.entities.Subscription.delete(id)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      setSelectedSubscriptions([]);
      setDeleteNote('');
      toast.success('Subscriptions deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete subscriptions: ' + error.message);
    }
  });

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedSubscriptions(subscriptions.map(s => s.id));
    } else {
      setSelectedSubscriptions([]);
    }
  };

  const handleSelectSubscription = (id, checked) => {
    if (checked) {
      setSelectedSubscriptions([...selectedSubscriptions, id]);
    } else {
      setSelectedSubscriptions(selectedSubscriptions.filter(sid => sid !== id));
    }
  };

  const handleBulkDelete = () => {
    if (selectedSubscriptions.length === 0) {
      toast.error('Please select subscriptions to delete');
      return;
    }
    if (window.confirm(`Are you sure you want to delete ${selectedSubscriptions.length} subscription(s)?${deleteNote ? `\n\nNote: ${deleteNote}` : ''}`)) {
      deleteSubscriptionsMutation.mutate(selectedSubscriptions);
    }
  };

  return (
    <div className="space-y-6">
      {/* Date Filter */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Revenue Period
            </CardTitle>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
            <Users className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Active Subscriptions</CardTitle>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeSubscriptions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completed Assessments</CardTitle>
            <UserPlus className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{completedAssessments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {dateFilter === 'month' ? 'This Month Revenue' : dateFilter === 'year' ? 'This Year Revenue' : 'Total Revenue'}
            </CardTitle>
            <DollarSign className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-gray-500 mt-1">{filteredPaidSubs.length} paid subscriptions</p>
          </CardContent>
        </Card>
      </div>

      {/* Calling Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Calling Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="calling" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#1e3a5f" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Conversion Rate */}
      <Card>
        <CardHeader>
          <CardTitle>Conversion Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Assessment Completion Rate</p>
              <p className="text-2xl font-bold text-blue-600">
                {totalUsers > 0 ? ((completedAssessments / totalUsers) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Free to Premium Conversion</p>
              <p className="text-2xl font-bold text-green-600">
                {totalUsers > 0 ? ((activeSubscriptions / totalUsers) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Churn Rate</p>
              <p className="text-2xl font-bold text-red-600">0.0%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Subscriptions</CardTitle>
            <div className="flex items-center gap-3">
              <Input
                placeholder="Note (e.g., testing)"
                value={deleteNote}
                onChange={(e) => setDeleteNote(e.target.value)}
                className="w-48"
              />
              <Button
                variant="destructive"
                onClick={handleBulkDelete}
                disabled={selectedSubscriptions.length === 0 || deleteSubscriptionsMutation.isPending}
              >
                {deleteSubscriptionsMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Selected ({selectedSubscriptions.length})
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2">
                    <Checkbox
                      checked={selectedSubscriptions.length === subscriptions?.length && subscriptions?.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="text-left py-3 px-4">User</th>
                  <th className="text-left py-3 px-4">Plan</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Amount</th>
                  <th className="text-left py-3 px-4">Period Start</th>
                  <th className="text-left py-3 px-4">Period End</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions?.map((sub) => {
                  const user = users?.find(u => u.id === sub.user_id);
                  return (
                    <tr key={sub.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <Checkbox
                          checked={selectedSubscriptions.includes(sub.id)}
                          onCheckedChange={(checked) => handleSelectSubscription(sub.id, checked)}
                        />
                      </td>
                      <td className="py-3 px-4">{user?.email || sub.user_id}</td>
                      <td className="py-3 px-4 capitalize">{sub.plan_type}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          sub.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {sub.status}
                          {sub.cancel_at_period_end && ' (canceling)'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {sub.plan_type === 'premium' || sub.plan_type === 'organizational' ? '$99' : '$0'}
                      </td>
                      <td className="py-3 px-4">
                        {sub.current_period_start ? format(new Date(sub.current_period_start), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="py-3 px-4">
                        {sub.current_period_end ? format(new Date(sub.current_period_end), 'MMM d, yyyy') : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}