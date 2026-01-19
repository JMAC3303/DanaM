import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Mail, Calendar, Sparkles, Trash2, Send, X, Eye, TestTube } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function AdminMarketingEmails() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [previewEmail, setPreviewEmail] = useState(null);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [editingEmail, setEditingEmail] = useState(null);
  
  const [formData, setFormData] = useState({
    subject: '',
    body: '',
    target_tags: [],
    scheduled_for: '',
    status: 'draft'
  });

  const { data: marketingEmails, isLoading } = useQuery({
    queryKey: ['marketing-emails'],
    queryFn: async () => {
      const emails = await base44.entities.MarketingEmail.list('-created_date', 100);
      return emails || [];
    }
  });

  const createEmailMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Creating marketing email with data:', data);
      const result = await base44.entities.MarketingEmail.create(data);
      console.log('Created marketing email:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Success creating email:', data);
      queryClient.invalidateQueries({ queryKey: ['marketing-emails'] });
      setIsDialogOpen(false);
      resetForm();
      toast.success('Marketing email created successfully');
    },
    onError: (error) => {
      console.error('Error creating email:', error);
      toast.error('Failed to create email: ' + error.message);
    }
  });

  const updateEmailMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return await base44.entities.MarketingEmail.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-emails'] });
      setIsDialogOpen(false);
      resetForm();
      toast.success('Email updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update email: ' + error.message);
    }
  });

  const deleteEmailMutation = useMutation({
    mutationFn: async (id) => {
      return await base44.entities.MarketingEmail.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketing-emails'] });
      toast.success('Email deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete email: ' + error.message);
    }
  });

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsAiGenerating(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a professional email marketing copywriter for Calling Navigator, a spiritual development platform.

ABOUT CALLING NAVIGATOR:
Calling Navigator helps Christians discover their God-given calling through a Divine Design Assessment based on 9 spiritual callings. Users take a 72-question assessment that reveals their top callings, receive personalized reports with scripture, strengths, growth areas, and connection to biblical heroes.

FEATURES & USER TYPES:
Free Users:
- Take the Divine Design Assessment (1 total)
- Basic assessment results report
- Personal notes and journaling

Premium Users ($99/year):
- Retake assessment every 6 months (or anytime if not relaxed)
- Weekly encouragement emails (52-week series personalized to their calling)
- Premium content and resources
- Priority support

APP STRUCTURE:
- Assessment: 72-question Divine Design Assessment
- Dashboard: View results, calling overview, scripture, strengths, growth areas
- Results Report: Detailed personalized calling report
- Account Settings: Manage profile and email preferences

VALID LINKS (use these real URLs):
- Home/Assessment: {{app_url}}/Assessment
- Dashboard: {{app_url}}/Dashboard
- Pricing: {{app_url}}/Pricing
- Account Settings: {{app_url}}/AccountSettings

USER REQUEST: ${aiPrompt}

Generate a compelling marketing email with:
- Attention-grabbing subject line
- Professional HTML email body with proper formatting
- Address the user personally (use first name placeholders like "Hi {{first_name}}")
- Include ONLY real, working links from the list above (use {{app_url}} placeholder)
- Clear call-to-action buttons
- Warm, encouraging tone appropriate for Christian spiritual development
- MUST end with this exact signature:

Grace & Peace,
The Calling Navigator Team

Return JSON with "subject" and "body" fields. Use HTML in body (paragraphs, headings, styled buttons for CTAs).`,
        response_json_schema: {
          type: "object",
          properties: {
            subject: { type: "string" },
            body: { type: "string" }
          }
        }
      });

      setFormData(prev => ({
        ...prev,
        subject: response.subject,
        body: response.body
      }));
      setAiPrompt('');
      toast.success('Email generated successfully!');
    } catch (error) {
      toast.error('Failed to generate email: ' + error.message);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      subject: '',
      body: '',
      target_tags: [],
      scheduled_for: '',
      status: 'draft'
    });
    setAiPrompt('');
    setEditingEmail(null);
  };

  const handleSubmit = (sendImmediately = false) => {
    if (!formData.subject || !formData.body || formData.target_tags.length === 0) {
      toast.error('Please fill in subject, body, and select at least one target tag');
      return;
    }

    let scheduledTime = null;
    if (sendImmediately) {
      scheduledTime = new Date().toISOString();
    } else if (formData.scheduled_for) {
      scheduledTime = new Date(formData.scheduled_for).toISOString();
    }

    const emailData = {
      subject: formData.subject,
      body: formData.body,
      target_tags: formData.target_tags,
      scheduled_for: scheduledTime,
      status: scheduledTime ? 'scheduled' : 'draft'
    };

    if (editingEmail) {
      updateEmailMutation.mutate({ id: editingEmail.id, data: emailData });
    } else {
      createEmailMutation.mutate(emailData);
    }
  };

  const handleEditDraft = (email) => {
    setEditingEmail(email);
    setFormData({
      subject: email.subject,
      body: email.body,
      target_tags: email.target_tags || [],
      scheduled_for: email.scheduled_for ? new Date(email.scheduled_for).toISOString().slice(0, 16) : '',
      status: email.status
    });
    setIsDialogOpen(true);
  };

  const handleTagToggle = (tag) => {
    setFormData(prev => ({
      ...prev,
      target_tags: prev.target_tags.includes(tag)
        ? prev.target_tags.filter(t => t !== tag)
        : [...prev.target_tags, tag]
    }));
  };

  const handleCancelEmail = (id) => {
    updateEmailMutation.mutate({
      id,
      data: { status: 'cancelled' }
    });
  };

  const handleSendTest = async (subject, body) => {
    setIsSendingTest(true);
    try {
      await base44.functions.invoke('sendTestMarketingEmail', { subject, body });
      toast.success('Test email sent to your inbox!');
    } catch (error) {
      toast.error('Failed to send test email: ' + error.message);
    } finally {
      setIsSendingTest(false);
    }
  };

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
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Marketing Emails
            </CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Email
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingEmail ? 'Edit Marketing Email' : 'Create Marketing Email'}</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                  {/* AI Email Generator */}
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                      <h3 className="font-semibold text-purple-900">AI Email Generator</h3>
                    </div>
                    <Textarea
                      placeholder="Describe the email you want to create... (e.g., 'Create an email promoting our premium features with a limited-time discount')"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      className="mb-3"
                      rows={3}
                    />
                    <Button
                      onClick={handleAiGenerate}
                      disabled={isAiGenerating}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {isAiGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Generate with AI
                        </>
                      )}
                    </Button>
                  </div>

                  <div>
                    <Label>Subject Line</Label>
                    <Input
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Enter email subject"
                    />
                  </div>

                  <div>
                    <Label>Email Body (HTML supported)</Label>
                    <Textarea
                      value={formData.body}
                      onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                      placeholder="Enter email body..."
                      rows={10}
                    />
                  </div>

                  <div>
                    <Label className="mb-3 block">Target Audience</Label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={formData.target_tags.includes('free')}
                          onCheckedChange={() => handleTagToggle('free')}
                        />
                        <Label>Free Users</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={formData.target_tags.includes('premium')}
                          onCheckedChange={() => handleTagToggle('premium')}
                        />
                        <Label>Premium Users</Label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Schedule Send Time (Optional)</Label>
                    <Input
                      type="datetime-local"
                      value={formData.scheduled_for}
                      onChange={(e) => setFormData({ ...formData, scheduled_for: e.target.value })}
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave empty to save as draft</p>
                  </div>

                  <div className="flex gap-3 pt-4 flex-wrap">
                    <Button 
                      variant="outline" 
                      onClick={() => setPreviewEmail({ subject: formData.subject, body: formData.body })}
                      disabled={!formData.subject || !formData.body}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleSendTest(formData.subject, formData.body)}
                      disabled={!formData.subject || !formData.body || isSendingTest}
                    >
                      {isSendingTest ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <TestTube className="w-4 h-4 mr-2" />
                          Send Test
                        </>
                      )}
                    </Button>
                    <Button 
                      onClick={() => handleSubmit(true)} 
                      disabled={createEmailMutation.isPending || updateEmailMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {(createEmailMutation.isPending || updateEmailMutation.isPending) ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Send Immediately
                        </>
                      )}
                    </Button>
                    <Button onClick={() => handleSubmit(false)} disabled={createEmailMutation.isPending || updateEmailMutation.isPending}>
                      {(createEmailMutation.isPending || updateEmailMutation.isPending) ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Calendar className="w-4 h-4 mr-2" />
                          {editingEmail ? 'Update' : (formData.scheduled_for ? 'Schedule Email' : 'Save as Draft')}
                        </>
                      )}
                    </Button>
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {marketingEmails?.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No marketing emails yet</p>
            ) : (
              marketingEmails?.map((email) => (
                <Card key={email.id} className={`border-l-4 ${
                  email.status === 'sent' ? 'border-l-green-500' :
                  email.status === 'scheduled' ? 'border-l-blue-500' :
                  email.status === 'cancelled' ? 'border-l-red-500' :
                  'border-l-gray-400'
                }`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{email.subject}</CardTitle>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {email.target_tags?.map(tag => (
                            <Badge key={tag} variant="outline">{tag}</Badge>
                          ))}
                          <Badge className={
                            email.status === 'sent' ? 'bg-green-100 text-green-800' :
                            email.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            email.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {email.status}
                          </Badge>
                          {email.recipients_count && (
                            <Badge className="bg-purple-100 text-purple-800">
                              {email.recipients_count} recipients
                            </Badge>
                          )}
                        </div>
                        {email.scheduled_for && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Calendar className="w-4 h-4" />
                            {email.status === 'sent' ? 'Sent at' : 'Scheduled for'}: {format(new Date(email.scheduled_for), 'PPp')}
                          </div>
                        )}
                        {email.sent_at && (
                          <div className="flex items-center gap-2 text-sm text-green-600 mt-1">
                            <Calendar className="w-4 h-4" />
                            Sent at: {format(new Date(email.sent_at), 'PPp')}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPreviewEmail(email)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Preview
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSendTest(email.subject, email.body)}
                          disabled={isSendingTest}
                        >
                          <TestTube className="w-4 h-4 mr-1" />
                          Test
                        </Button>
                        {email.status === 'scheduled' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelEmail(email.id)}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancel
                          </Button>
                        )}
                        {email.status === 'draft' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditDraft(email)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deleteEmailMutation.mutate(email.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <details className="group">
                      <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-700 list-none flex items-center gap-2">
                        <span className="group-open:rotate-90 transition-transform">▶</span>
                        View Email Body
                      </summary>
                      <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div dangerouslySetInnerHTML={{ __html: email.body }} />
                      </div>
                    </details>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={!!previewEmail} onOpenChange={() => setPreviewEmail(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
          </DialogHeader>
          {previewEmail && (
            <div className="space-y-4">
              <div>
                <Label className="text-gray-600">Subject:</Label>
                <p className="font-semibold text-lg">{previewEmail.subject}</p>
              </div>
              <div className="border-t pt-4">
                <div 
                  className="prose prose-sm max-w-none p-6 bg-white rounded border"
                  dangerouslySetInnerHTML={{ __html: previewEmail.body }}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}