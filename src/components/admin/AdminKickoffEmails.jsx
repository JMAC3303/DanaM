import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, Plus, Edit2, Trash2, Send, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { CALLING_DATA } from '@/components/assessment/callingData';


const KICKOFF_EMAIL_TEMPLATES = {
  1: {
    premium: {
      subject: "Welcome back! Your Divine Design as Called to {{calling_label}}",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to {{calling_label}}</strong></p>

<p>As a Premium member, you have access to powerful tools to live out this calling:</p>

<ul>
  <li><strong>52-week Encouragement Series</strong> - Weekly emails designed specifically for your calling to inspire and guide you</li>
  <li><strong>Personalized Results Report</strong> - Deep insights into your strengths, growth areas, and how God has designed you</li>
  <li><strong>Assessment Retakes</strong> - Reassess every 6 months to track your spiritual growth</li>
  <li><strong>Premium Resources</strong> - Exclusive content to help you live out your calling more fully</li>
  <li><strong>Peer & Group Assessment Tools</strong> - Understand how others see your calling</li>
</ul>

<p>Your encouragement emails begin this week. Check your inbox for Week 1 of your personalized series.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: {{calling_label}} – Unlock Your Full Potential",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals that you are:</p>

<p><strong>Called to {{calling_label}}</strong></p>

<p>This is profound—God has wired you with a unique design to reflect His character and serve His kingdom. Your personalized report shows how you're built to:</p>

<p>{{calling_description}}</p>

<p><strong>Ready to go deeper?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - A year of weekly guidance tailored to your calling</li>
  <li><strong>Complete Insights Report</strong> - Full analysis of your strengths, growth edges, and biblical parallels</li>
  <li><strong>Retake Anytime</strong> - Assess again every 6 months to track your spiritual evolution</li>
  <li><strong>Premium Resources</strong> - Deepen your journey with exclusive biblical and practical resources</li>
  <li><strong>Group & Peer Tools</strong> - Help others discover their callings and build communities around shared design</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll have a year of personalized encouragement designed to help you step into the fullness of your calling.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  }
};

export default function AdminKickoffEmails() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [selectedCalling, setSelectedCalling] = useState('1');
  const [selectedType, setSelectedType] = useState('premium');
  const [formData, setFormData] = useState({ subject: '', body: '', is_active: true });
  const [showDeleteDialog, setShowDeleteDialog] = useState(null);
  const [showPreview, setShowPreview] = useState(null);

  const { data: kickoffEmails, isLoading } = useQuery({
    queryKey: ['kickoff-emails'],
    queryFn: async () => {
      const emails = await base44.entities.KickoffEmail.list('-calling_number', 50);
      return emails || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.KickoffEmail.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['kickoff-emails']);
      setFormData({ subject: '', body: '', is_active: true });
      toast.success('Kickoff email created successfully');
    },
    onError: () => toast.error('Failed to create kickoff email')
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.KickoffEmail.update(editingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['kickoff-emails']);
      setEditingId(null);
      setFormData({ subject: '', body: '', is_active: true });
      toast.success('Kickoff email updated successfully');
    },
    onError: () => toast.error('Failed to update kickoff email')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.KickoffEmail.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['kickoff-emails']);
      setShowDeleteDialog(null);
      toast.success('Kickoff email deleted successfully');
    },
    onError: () => toast.error('Failed to delete kickoff email')
  });

  const testEmailMutation = useMutation({
    mutationFn: async () => {
      const result = await base44.functions.invoke('sendTestKickoffEmail', {
        subject: formData.subject,
        body: formData.body
      });
      return result;
    },
    onSuccess: () => {
      toast.success('Test email sent to your inbox');
    },
    onError: () => toast.error('Failed to send test email')
  });

  const handleLoadTemplate = () => {
    const template = KICKOFF_EMAIL_TEMPLATES[parseInt(selectedCalling)]?.[selectedType];
    if (template) {
      setFormData({
        subject: template.subject,
        body: template.body,
        is_active: true
      });
      toast.success('Template loaded - customize as needed');
    }
  };

  const handleSave = () => {
    const data = {
      calling_number: parseInt(selectedCalling),
      recipient_type: selectedType,
      subject: formData.subject,
      body: formData.body,
      is_active: formData.is_active
    };

    if (editingId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (email) => {
    setEditingId(email.id);
    setSelectedCalling(email.calling_number.toString());
    setSelectedType(email.recipient_type);
    setFormData({ subject: email.subject, body: email.body, is_active: email.is_active });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ subject: '', body: '', is_active: true });
    setSelectedCalling('1');
    setSelectedType('premium');
  };

  const existingEmail = kickoffEmails?.find(e => e.calling_number === parseInt(selectedCalling) && e.recipient_type === selectedType);

  if (isLoading) return <div className="flex justify-center items-center py-8"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Kickoff Emails</h2>
        <p className="text-gray-600">Automatic emails sent when users complete an assessment based on their primary calling.</p>
      </div>

      {/* Editor */}
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Kickoff Email' : 'Create Kickoff Email'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Calling Number</Label>
              <Select value={selectedCalling} onValueChange={setSelectedCalling} disabled={!!editingId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CALLING_DATA).map(([num, data]) => (
                    <SelectItem key={num} value={num}>{num} - {data.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Recipient Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType} disabled={!!editingId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="premium">Premium Subscriber</SelectItem>
                  <SelectItem value="non_premium">Non-Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {!editingId && !existingEmail && (
            <Button onClick={handleLoadTemplate} variant="outline" className="w-full">
              Load Template
            </Button>
          )}

          <div>
            <Label>Subject</Label>
            <Input
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="Email subject line"
            />
          </div>

          <div>
            <Label>Body (HTML/Markdown)</Label>
            <Textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              placeholder="Email body content"
              className="min-h-64 font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="is_active" className="mb-0">Active</Label>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
              {createMutation.isPending || updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save
            </Button>
            {editingId && <Button onClick={handleCancel} variant="outline">Cancel</Button>}
            <Button onClick={() => setShowPreview(formData)} variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={() => testEmailMutation.mutate()} disabled={testEmailMutation.isPending || !formData.subject || !formData.body} variant="outline" className="text-green-600 hover:text-green-700">
              {testEmailMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Send Test
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      <div className="space-y-6">
        {['premium', 'non_premium'].map((type) => {
          const typeEmails = kickoffEmails?.filter(e => e.recipient_type === type) || [];
          return (
            <div key={type}>
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                {type === 'premium' ? 'Premium Subscriber Emails' : 'Non-Member Emails'}
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {typeEmails.length === 0 ? (
                  <p className="text-gray-500 text-sm py-4">No emails configured</p>
                ) : (
                  typeEmails.map((email) => (
                    <Card key={email.id} className={!email.is_active ? 'opacity-50' : ''}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
                                {email.calling_number} - {CALLING_DATA[email.calling_number].label}
                              </span>
                            </div>
                            <h4 className="font-semibold text-gray-800">{email.subject}</h4>
                            <p className="text-sm text-gray-600 mt-1">{email.body.substring(0, 100)}...</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="icon" variant="outline" onClick={() => handleEdit(email)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="outline" onClick={() => setShowDeleteDialog(email.id)} className="text-red-600 hover:text-red-700">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog !== null} onOpenChange={() => setShowDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Kickoff Email</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(showDeleteDialog)} className="bg-red-600 hover:bg-red-700">
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-96 overflow-y-auto">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-800">Subject:</h4>
                <p className="text-gray-700">{showPreview.subject}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Body:</h4>
                <div className="bg-gray-50 rounded p-4 max-w-none" style={{ lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: showPreview.body.replace(/<p>/g, '<p style="margin: 12px 0;">').replace(/<h[1-6]>/g, (match) => `${match.slice(0, -1)} style="margin: 16px 0 8px; font-weight: 600;">`) }} />
              </div>
              <Button onClick={() => setShowPreview(null)} className="w-full">Close</Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}