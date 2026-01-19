import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, Mail, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminEmailLogs() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: sentEmails, isLoading } = useQuery({
    queryKey: ['admin-sent-emails'],
    queryFn: async () => {
      const emails = await base44.asServiceRole.entities.SentEmail.list('-sent_at', 500);
      return emails || [];
    }
  });

  const filteredEmails = sentEmails?.filter(email => 
    email.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.calling_number?.toString().includes(searchQuery) ||
    email.week_number?.toString().includes(searchQuery)
  );

  // Group emails by campaign_id to show unique campaigns
  const emailsByCampaign = filteredEmails?.reduce((acc, email) => {
    if (!acc[email.campaign_id]) {
      acc[email.campaign_id] = [];
    }
    acc[email.campaign_id].push(email);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Email Logs
          </CardTitle>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by email, subject, calling number, or week..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {!emailsByCampaign || Object.keys(emailsByCampaign).length === 0 ? (
              <p className="text-gray-500 text-center py-8">No emails sent yet</p>
            ) : (
              Object.entries(emailsByCampaign).map(([campaignId, emails]) => {
                const firstEmail = emails[0];
                return (
                  <Card key={campaignId} className="border-l-4 border-l-blue-500">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{firstEmail.subject}</CardTitle>
                          <div className="flex flex-wrap gap-2 mb-2">
                            <Badge variant="outline">Calling #{firstEmail.calling_number}</Badge>
                            <Badge variant="outline">Week {firstEmail.week_number}</Badge>
                            <Badge className="bg-green-100 text-green-800">
                              {emails.length} recipient{emails.length !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(firstEmail.sent_at), 'PPp')}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <details className="group">
                        <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-700 list-none flex items-center gap-2">
                          <span className="group-open:rotate-90 transition-transform">▶</span>
                          View Recipients
                        </summary>
                        <div className="mt-3 space-y-2 pl-6">
                          {emails.map((email, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm py-2 border-b border-gray-100 last:border-0">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700">{email.user_email}</span>
                              <span className="text-gray-400 text-xs ml-auto">
                                {format(new Date(email.sent_at), 'p')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}