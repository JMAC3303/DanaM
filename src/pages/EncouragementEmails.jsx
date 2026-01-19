import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Mail } from 'lucide-react';
import { format } from 'date-fns';

export default function EncouragementEmails() {
  const { data: user } = useQuery({
    queryKey: ['current-user-emails'],
    queryFn: () => base44.auth.me()
  });

  const { data: sentEmails, isLoading } = useQuery({
    queryKey: ['sent-emails', user?.email],
    queryFn: async () => {
      const emails = await base44.entities.SentEmail.filter(
        { user_email: user.email },
        '-sent_at',
        100
      );
      // Remove duplicates based on campaign_id
      const uniqueEmails = [];
      const seenCampaignIds = new Set();
      for (const email of emails) {
        if (!seenCampaignIds.has(email.campaign_id)) {
          seenCampaignIds.add(email.campaign_id);
          uniqueEmails.push(email);
        }
      }
      return uniqueEmails;
    },
    enabled: !!user
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Encouragement Emails</h1>
          <p className="text-gray-600">
            Weekly emails to help you grow in your calling
          </p>
        </div>

        {!sentEmails || sentEmails.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Mail className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500 text-center">
                You haven't received any encouragement emails yet.<br />
                Check back after completing your assessment!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sentEmails.map((email) => (
              <Card key={email.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{email.subject}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        Week {email.week_number} • {format(new Date(email.sent_at || email.created_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div 
                    className="prose prose-sm max-w-none [&>p]:mb-4 [&>p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ 
                      __html: email.body
                        .replace(/{{user_name}}/g, user?.full_name?.split(' ')[0] || 'Friend')
                        .replace(/{{name}}/g, user?.full_name?.split(' ')[0] || 'Friend')
                        .replace(/{{app_url}}/g, window.location.origin)
                    }}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}