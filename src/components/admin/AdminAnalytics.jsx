import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Users, DollarSign, TrendingUp, UserPlus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AdminAnalytics() {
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

  const totalUsers = users?.length || 0;
  const activeSubscriptions = subscriptions?.filter(s => s.status === 'active').length || 0;
  const completedAssessments = assessments?.filter(a => a.status === 'completed').length || 0;
  const monthlyRevenue = activeSubscriptions * 9.99; // Simplified calculation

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
            <CardTitle className="text-sm font-medium text-gray-600">Monthly Revenue</CardTitle>
            <DollarSign className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${monthlyRevenue.toFixed(2)}</div>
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