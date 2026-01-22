import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Users, DollarSign, TrendingUp, UserPlus, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, parseISO } from 'date-fns';

export default function AdminAnalytics() {
  const [dateFilter, setDateFilter] = useState('all');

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
    </div>
  );
}