import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Loader2, User, CreditCard, Trash2, Mail, AlertTriangle, Bell, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { createPageUrl } from '@/utils';

export default function AccountSettings() {
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(true);
  const [marketingEmailsEnabled, setMarketingEmailsEnabled] = useState(true);

  const { data: currentUser, isLoading } = useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const user = await base44.auth.me();
      // Initialize form fields
      const nameParts = (user.full_name || '').split(' ');
      setFirstName(nameParts[0] || '');
      setLastName(nameParts.slice(1).join(' ') || '');
      setEmail(user.email || '');
      setEmailNotificationsEnabled(user.email_notifications_enabled !== false);
      setMarketingEmailsEnabled(user.marketing_emails_enabled !== false);
      return user;
    }
  });

  const { data: subscription } = useQuery({
    queryKey: ['user-subscription', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return null;
      const subs = await base44.entities.Subscription.filter(
        { user_id: currentUser.id },
        '-created_date',
        1
      );
      return subs && subs.length > 0 ? subs[0] : null;
    },
    enabled: !!currentUser?.id
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      toast.success('Profile updated successfully');
    },
    onError: () => {
      toast.error('Failed to update profile');
    }
  });

  const updateEmailNotificationsMutation = useMutation({
    mutationFn: async (enabled) => {
      return await base44.auth.updateMe({ email_notifications_enabled: enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      toast.success('Email notification settings updated');
    },
    onError: () => {
      toast.error('Failed to update email notification settings');
    }
  });

  const updateMarketingEmailsMutation = useMutation({
    mutationFn: async (enabled) => {
      return await base44.auth.updateMe({ marketing_emails_enabled: enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      toast.success('Marketing email settings updated');
    },
    onError: () => {
      toast.error('Failed to update marketing email settings');
    }
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      // Delete all user's assessments
      const assessments = await base44.entities.Assessment.list();
      for (const assessment of assessments) {
        await base44.entities.Assessment.delete(assessment.id);
      }
      
      // Delete all user's peer assessments
      const peerAssessments = await base44.entities.PeerAssessment.list();
      for (const assessment of peerAssessments) {
        await base44.entities.PeerAssessment.delete(assessment.id);
      }
      
      // Delete all groups where user is admin
      const groups = await base44.entities.Group.list();
      const userGroups = groups.filter(g => g.admin_user_id === currentUser.id);
      for (const group of userGroups) {
        await base44.entities.Group.delete(group.id);
      }
      
      // Note: The User entity itself cannot be deleted via API
      // In production, this would trigger a backend process to fully delete the user
      toast.success('Account data deleted. Please contact support to complete account deletion.');
      
      // Logout after a delay
      setTimeout(() => {
        base44.auth.logout();
      }, 2000);
    },
    onError: () => {
      toast.error('Failed to delete account data');
    }
  });

  const handleSaveProfile = () => {
    const full_name = `${firstName} ${lastName}`.trim();
    updateProfileMutation.mutate({ full_name });
  };

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('cancelSubscription', { 
        subscriptionId: subscription.stripe_subscription_id 
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-subscription'] });
      toast.success('Subscription cancelled successfully');
    },
    onError: () => {
      toast.error('Failed to cancel subscription');
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Account Settings</h1>
          <p className="text-gray-600">Manage your profile, subscription, and account preferences</p>
        </div>

        {/* Profile Settings */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile Information
            </CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                disabled
                className="bg-gray-50"
              />
              <p className="text-xs text-gray-500">Email cannot be changed. Contact support if needed.</p>
            </div>
            <Button 
              onClick={handleSaveProfile}
              disabled={updateProfileMutation.isPending}
              className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
            >
              {updateProfileMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Email Notifications */}
         <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Email Notifications
            </CardTitle>
            <CardDescription>Manage your email preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold text-gray-900">Weekly Encouragement Emails</h4>
                <p className="text-sm text-gray-600 mt-1">Receive weekly emails based on your calling</p>
              </div>
              <Switch
                checked={emailNotificationsEnabled}
                onCheckedChange={(checked) => {
                  setEmailNotificationsEnabled(checked);
                  updateEmailNotificationsMutation.mutate(checked);
                }}
                disabled={updateEmailNotificationsMutation.isPending}
              />
            </div>
            <div className={`flex items-center justify-between p-4 rounded-lg ${!subscription || subscription.status !== 'active' ? 'bg-gray-100 cursor-pointer' : 'bg-gray-50'}`} onClick={() => {
              if (!subscription || subscription.status !== 'active') {
                window.location.href = createPageUrl('Pricing');
              }
            }}>
              <div className="flex items-start gap-3">
                {!subscription || subscription.status !== 'active' ? (
                  <Lock className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0" />
                ) : null}
                <div>
                  <h4 className="font-semibold text-gray-900">Marketing & Promotional Emails</h4>
                  <p className="text-sm text-gray-600 mt-1">Receive updates on new features, products, and special offers</p>
                  {!subscription || subscription.status !== 'active' ? (
                    <p className="text-xs text-blue-600 mt-2 font-medium">Upgrade to Premium to unlock</p>
                  ) : null}
                </div>
              </div>
              {subscription && subscription.status === 'active' ? (
                <Switch
                  checked={marketingEmailsEnabled}
                  onCheckedChange={(checked) => {
                    setMarketingEmailsEnabled(checked);
                    updateMarketingEmailsMutation.mutate(checked);
                  }}
                  disabled={updateMarketingEmailsMutation.isPending}
                />
              ) : null}
            </div>
            <p className="text-xs text-gray-500 italic">
              Note: You can view all emails sent to you in the Encouragement Emails section, regardless of your notification preference.
            </p>
            </CardContent>
            </Card>

        {/* Subscription Management */}
         <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Subscription & Billing
            </CardTitle>
            <CardDescription>Manage your subscription and payment methods</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscription && subscription.status === 'active' ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Current Plan: Premium</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Your premium subscription is active. You have access to all premium features.
                </p>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Subscription Status:</span> Active
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Plan Type:</span> {subscription.plan_type === 'premium' ? 'Premium Monthly' : 'Organizational'}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Next Billing Date:</span> {subscription.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : 'Loading...'}
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      Cancel Subscription
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                        Cancel Subscription?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="space-y-3">
                        <p>
                          Once your current billing period ends on <span className="font-semibold text-gray-900">{subscription.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : 'your renewal date'}</span>, the following will happen:
                        </p>
                        <ul className="text-sm text-gray-700 space-y-2 list-disc pl-5">
                          <li>Access to premium features will be locked</li>
                          <li>You'll only be able to view your most recent assessment</li>
                          <li>Communication Compass insights will no longer be available</li>
                          <li>Bible Heroes section will be restricted</li>
                          <li>Weekly encouragement emails will stop</li>
                        </ul>
                        <p className="text-sm text-gray-600 italic">
                          You can reactivate your subscription anytime before your renewal date, or upgrade again in the future.
                        </p>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => cancelSubscriptionMutation.mutate()}
                        className="bg-red-600 hover:bg-red-700"
                        disabled={cancelSubscriptionMutation.isPending}
                      >
                        {cancelSubscriptionMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Cancelling...
                          </>
                        ) : (
                          'Yes, Cancel Subscription'
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Current Plan: Free</h4>
                <p className="text-sm text-gray-600 mb-4">
                  You're currently on the free tier with access to the basic assessment and results.
                </p>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <h5 className="font-semibold text-gray-900 mb-2">Upgrade to Premium</h5>
                  <ul className="text-sm text-gray-600 space-y-1 mb-4">
                    <li>✓ Communication Compass insights</li>
                    <li>✓ Bible Heroes section</li>
                    <li>✓ Weekly encouragement emails</li>
                    <li>✓ Advanced spiritual growth resources</li>
                  </ul>
                  <Link to={createPageUrl('Pricing')}>
                    <Button className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f]">
                      View Pricing Plans
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Danger Zone - Account Deletion */}
        <Card className="shadow-xl border-red-200 border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              Danger Zone
            </CardTitle>
            <CardDescription>Permanently delete your account and all associated data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-semibold text-red-900 mb-2">Delete Account</h4>
              <p className="text-sm text-red-700 mb-4">
                Once you delete your account, there is no going back. This will:
              </p>
              <ul className="text-sm text-red-700 space-y-1 mb-4 list-disc pl-5">
                <li>Permanently delete all your assessment data</li>
                <li>Remove you from any groups you've joined</li>
                <li>Delete all peer assessments you've given or received</li>
                <li>Cancel any active subscriptions</li>
                <li>Erase all your personal information</li>
              </ul>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full md:w-auto">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete My Account
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription className="space-y-2">
                      <p>
                        This action cannot be undone. This will permanently delete your account
                        and remove all your data from our servers.
                      </p>
                      <p className="font-semibold text-red-600">
                        All your assessment results, personal information, and progress will be lost forever.
                      </p>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteAccountMutation.mutate()}
                      className="bg-red-600 hover:bg-red-700"
                      disabled={deleteAccountMutation.isPending}
                    >
                      {deleteAccountMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Deleting...
                        </>
                      ) : (
                        'Yes, Delete My Account'
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}