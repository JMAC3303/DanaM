import React, { useState } from 'react';
import { ChevronDown, Edit, Mail, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { CALLING_DATA } from '@/components/assessment/callingData';
import ReactMarkdown from 'react-markdown';

export default function EmailCampaignGroup({ callingNumber, emails, onEdit }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const queryClient = useQueryClient();
  const calling = CALLING_DATA[callingNumber];

  const deleteEmailMutation = useMutation({
    mutationFn: (emailId) => base44.entities.EmailCampaign.delete(emailId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-email-campaigns'] });
      toast.success('Email deleted');
    }
  });

  const sendTestEmailMutation = useMutation({
    mutationFn: async (campaign) => {
      const user = await base44.auth.me();
      const firstName = user.full_name?.split(' ')[0] || 'Friend';
      
      let personalizedBody = campaign.body.replace(/\[name\]/g, firstName);
      const footer = `<hr style='margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;'><p style='color: #6b7280; font-size: 12px; text-align: center;'>You're receiving this because you completed the Calling Navigator assessment.<br><a href='${window.location.origin}/email-preferences' style='color: #2563eb;'>Manage your email preferences</a></p>`;
      
      const fullBody = personalizedBody + '\n\n' + footer;
      
      return base44.integrations.Core.SendEmail({
        to: user.email,
        subject: `[TEST] ${campaign.subject}`,
        body: fullBody
      });
    },
    onSuccess: () => {
      toast.success('Test email sent to your inbox!');
    }
  });

  const sortedEmails = [...emails].sort((a, b) => a.week_number - b.week_number);

  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full bg-gradient-to-r from-blue-50 to-blue-25 p-4 flex items-center gap-3 hover:bg-blue-100 transition-colors"
      >
        <ChevronDown className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        <div className="text-left flex-1">
          <h3 className="font-bold text-lg">Calling {callingNumber} - {calling.label}</h3>
          <p className="text-sm text-gray-600">{sortedEmails.length} emails in series</p>
        </div>
      </button>

      {isExpanded && (
        <div className="divide-y bg-white">
          {sortedEmails.map((email) => (
            <div key={email.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                      Week {email.week_number}
                    </span>
                  </div>
                  <p className="font-semibold mb-2">{email.subject}</p>
                  {email.scripture_reference && (
                    <p className="text-sm text-gray-600 mb-3">{email.scripture_reference}</p>
                  )}
                  <div className="text-sm text-gray-700 prose prose-sm max-w-none bg-gray-50 p-3 rounded border border-gray-200 max-h-40 overflow-y-auto">
                    <ReactMarkdown>{email.body}</ReactMarkdown>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sendTestEmailMutation.mutate(email)}
                    disabled={sendTestEmailMutation.isPending}
                    title="Send test email"
                  >
                    <Mail className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(email)}
                    title="Edit email"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteEmailMutation.mutate(email.id)}
                    disabled={deleteEmailMutation.isPending}
                    title="Delete email"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}