import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function AdminEmailCampaigns() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmail, setEditingEmail] = useState(null);
  const [formData, setFormData] = useState({
    calling_number: 1,
    week_number: 1,
    subject: '',
    body: '',
    scripture_reference: ''
  });

  const { data: emailCampaigns, isLoading } = useQuery({
    queryKey: ['admin-email-campaigns'],
    queryFn: () => base44.entities.EmailCampaign.list()
  });

  const createEmailMutation = useMutation({
    mutationFn: async (data) => {
      if (editingEmail) {
        return await base44.entities.EmailCampaign.update(editingEmail.id, data);
      }
      return await base44.entities.EmailCampaign.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-email-campaigns'] });
      toast.success(editingEmail ? 'Email updated' : 'Email created');
      setIsDialogOpen(false);
      setEditingEmail(null);
      resetForm();
    },
    onError: () => {
      toast.error('Failed to save email');
    }
  });

  const deleteEmailMutation = useMutation({
    mutationFn: (emailId) => base44.entities.EmailCampaign.delete(emailId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-email-campaigns'] });
      toast.success('Email deleted');
    }
  });

  const resetForm = () => {
    setFormData({
      calling_number: 1,
      week_number: 1,
      subject: '',
      body: '',
      scripture_reference: ''
    });
  };

  const handleEdit = (email) => {
    setEditingEmail(email);
    setFormData({
      calling_number: email.calling_number,
      week_number: email.week_number,
      subject: email.subject,
      body: email.body,
      scripture_reference: email.scripture_reference || ''
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createEmailMutation.mutate(formData);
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
            <CardTitle>Weekly Email Campaigns</CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) {
                setEditingEmail(null);
                resetForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button className="bg-[#1e3a5f] hover:bg-[#2a4c6f]">
                  <Plus className="w-4 h-4 mr-2" />
                  New Email
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingEmail ? 'Edit Email' : 'Create New Email'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Calling Number</Label>
                      <Select
                        value={formData.calling_number.toString()}
                        onValueChange={(value) => setFormData({ ...formData, calling_number: parseInt(value) })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                            <SelectItem key={num} value={num.toString()}>Calling {num}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Week Number</Label>
                      <Input
                        type="number"
                        min="1"
                        max="52"
                        value={formData.week_number}
                        onChange={(e) => setFormData({ ...formData, week_number: parseInt(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Subject Line</Label>
                    <Input
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Email subject..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Scripture Reference</Label>
                    <Input
                      value={formData.scripture_reference}
                      onChange={(e) => setFormData({ ...formData, scripture_reference: e.target.value })}
                      placeholder="e.g., John 3:16"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Body</Label>
                    <Textarea
                      value={formData.body}
                      onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                      placeholder="Email content (HTML supported)..."
                      rows={10}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createEmailMutation.isPending}>
                      {createEmailMutation.isPending ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                      ) : (
                        editingEmail ? 'Update' : 'Create'
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {!emailCampaigns || emailCampaigns.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No email campaigns yet</p>
          ) : (
            <div className="space-y-4">
              {emailCampaigns.map((email) => (
                <div key={email.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Calling {email.calling_number}
                        </span>
                        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          Week {email.week_number}
                        </span>
                      </div>
                      <p className="font-semibold mb-1">{email.subject}</p>
                      {email.scripture_reference && (
                        <p className="text-sm text-gray-600 mb-2">{email.scripture_reference}</p>
                      )}
                      <p className="text-sm text-gray-500 line-clamp-2">{email.body}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(email)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteEmailMutation.mutate(email.id)}
                        disabled={deleteEmailMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}