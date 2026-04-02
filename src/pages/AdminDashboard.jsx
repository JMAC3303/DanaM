import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Users, CreditCard, Mail, TrendingUp, Settings, BookOpen, Tag, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AdminSubscriptions from '@/components/admin/AdminSubscriptions';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminEmailCampaigns from '@/components/admin/AdminEmailCampaigns';
import AdminAnalytics from '@/components/admin/AdminAnalytics';
import AdminContent from '@/components/admin/AdminContent';
import AdminCoupons from '@/components/admin/AdminCoupons';
import AdminKickoffEmails from '@/components/admin/AdminKickoffEmails';
import AdminEmailLogs from '@/components/admin/AdminEmailLogs';
import AdminMarketingEmails from '@/components/admin/AdminMarketingEmails';
import AdminSiteSettings from '@/components/admin/AdminSiteSettings';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const { data: currentUser, isLoading } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me()
  });

  // Check if user is admin
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="shadow-xl max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Access Denied</CardTitle>
            <CardDescription>You do not have permission to access this page.</CardDescription>
          </CardHeader>
          <CardContent>
            <button 
              onClick={() => navigate(createPageUrl('Home'))}
              className="text-blue-600 hover:underline"
            >
              Return to Home
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage subscriptions, users, content, and analytics</p>
        </div>

        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-8 gap-2 p-2 bg-white rounded-lg border shadow-sm h-auto">
            <TabsTrigger value="analytics" className="flex items-center gap-2 py-3 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="flex items-center gap-2 py-3 data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">Subscriptions</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2 py-3 data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex items-center gap-2 py-3 data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              <Mail className="w-4 h-4" />
              <span className="hidden sm:inline">Campaigns</span>
            </TabsTrigger>
            <TabsTrigger value="kickoff" className="flex items-center gap-2 py-3 data-[state=active]:bg-red-500 data-[state=active]:text-white">
              <Zap className="w-4 h-4" />
              <span className="hidden sm:inline">Kickoff</span>
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2 py-3 data-[state=active]:bg-pink-500 data-[state=active]:text-white">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Content</span>
            </TabsTrigger>
            <TabsTrigger value="coupons" className="flex items-center gap-2 py-3 data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
              <Tag className="w-4 h-4" />
              <span className="hidden sm:inline">Coupons</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2 py-3 data-[state=active]:bg-teal-500 data-[state=active]:text-white">
              <Mail className="w-4 h-4" />
              <span className="hidden sm:inline">Email Logs</span>
            </TabsTrigger>
            <TabsTrigger value="marketing" className="flex items-center gap-2 py-3 data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              <Mail className="w-4 h-4" />
              <span className="hidden sm:inline">Marketing</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 py-3 data-[state=active]:bg-gray-700 data-[state=active]:text-white">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <AdminAnalytics />
          </TabsContent>

          <TabsContent value="subscriptions">
            <AdminSubscriptions />
          </TabsContent>

          <TabsContent value="users">
            <AdminUsers />
          </TabsContent>

          <TabsContent value="emails">
            <AdminEmailCampaigns />
          </TabsContent>

          <TabsContent value="kickoff">
            <AdminKickoffEmails />
          </TabsContent>

          <TabsContent value="content">
            <AdminContent />
          </TabsContent>

          <TabsContent value="coupons">
            <AdminCoupons />
          </TabsContent>

          <TabsContent value="logs">
            <AdminEmailLogs />
          </TabsContent>

          <TabsContent value="marketing">
            <AdminMarketingEmails />
          </TabsContent>

          <TabsContent value="settings">
            <AdminSiteSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}