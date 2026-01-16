import React, { useState } from 'react';
import { ChevronDown, Edit, Mail, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { CALLING_DATA } from '@/components/assessment/callingData';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function EmailCampaignGroup({ callingNumber, emails, onEdit }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [testEmailDialog, setTestEmailDialog] = useState({ open: false, campaign: null, targetEmail: '' });
  const queryClient = useQueryClient();
  const calling = CALLING_DATA[callingNumber];

  const { data: currentUser } = useQuery({
    queryKey: ['current-user-email'],
    queryFn: async () => {
      return await base44.auth.me();
    }
  });

  const deleteEmailMutation = useMutation({
    mutationFn: (emailId) => base44.entities.EmailCampaign.delete(emailId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-email-campaigns'] });
      toast.success('Email deleted');
    }
  });

  const sendTestEmailMutation = useMutation({
    mutationFn: async ({ campaign, targetEmail }) => {
      return base44.functions.invoke('sendTestEmailAnyUser', {
        email: targetEmail,
        calling_number: callingNumber,
        week_number: campaign.week_number
      });
    },
    onSuccess: () => {
      toast.success('Test email sent!');
      setTestEmailDialog({ open: false, campaign: null, targetEmail: '' });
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
                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded border border-gray-200 max-h-40 overflow-y-auto max-w-none" style={{ lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: email.body.replace(/<p>/g, '<p style="margin: 12px 0;">').replace(/<h[1-6]>/g, (match) => `${match.slice(0, -1)} style="margin: 16px 0 8px; font-weight: 600;">`) }} />
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTestEmailDialog({ open: true, campaign: email })}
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

      <AlertDialog open={testEmailDialog.open} onOpenChange={(open) => setTestEmailDialog({ ...testEmailDialog, open })}>
         <AlertDialogContent>
           <AlertDialogHeader>
             <AlertDialogTitle>Send Test Email</AlertDialogTitle>
             <AlertDialogDescription>
               Enter the email address to send the test to
             </AlertDialogDescription>
           </AlertDialogHeader>
           <div className="space-y-3">
             <input
               type="email"
               placeholder="user@example.com"
               value={testEmailDialog.targetEmail}
               onChange={(e) => setTestEmailDialog({ ...testEmailDialog, targetEmail: e.target.value })}
               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
             />
             <div className="flex justify-end gap-3">
               <AlertDialogCancel>Cancel</AlertDialogCancel>
               <AlertDialogAction
                 onClick={() => testEmailDialog.campaign && testEmailDialog.targetEmail && sendTestEmailMutation.mutate({ campaign: testEmailDialog.campaign, targetEmail: testEmailDialog.targetEmail })}
                 disabled={sendTestEmailMutation.isPending || !testEmailDialog.targetEmail}
                 className="bg-blue-600 hover:bg-blue-700"
               >
                 {sendTestEmailMutation.isPending ? 'Sending...' : 'Send Now'}
               </AlertDialogAction>
             </div>
           </div>
         </AlertDialogContent>
       </AlertDialog>
    </div>
  );
}