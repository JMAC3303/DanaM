import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Search, Mail } from 'lucide-react';
import { format } from 'date-fns';

function EmailLogModal({ userEmail }) {
  const { data: sentEmails, isLoading } = useQuery({
    queryKey: ['user-sent-emails', userEmail],
    queryFn: () => base44.entities.SentEmail.filter(
      { user_email: userEmail },
      '-sent_at',
      100
    )
  });

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Mail className="w-4 h-4" />
          Email Log
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Email History: {userEmail}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : !sentEmails || sentEmails.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No emails sent yet</p>
        ) : (
          <div className="space-y-3">
            {sentEmails.map((email) => (
              <div key={email.id} className="border rounded-lg p-3 bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{email.subject}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Week {email.week_number} • Calling {email.calling_number}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 whitespace-nowrap ml-2">
                    {format(new Date(email.sent_at || email.created_date), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminUsers() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list('-created_date')
  });

  const { data: assessments, isLoading: assessmentsLoading } = useQuery({
    queryKey: ['admin-assessments'],
    queryFn: async () => {
      const response = await base44.functions.invoke('getAdminAssessments');
      console.log('Admin assessments response:', response.data.assessments);
      return response.data.assessments;
    }
  });

  if (isLoading || assessmentsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const getAssessmentStatus = (userEmail) => {
    if (!assessments) return 'Loading...';
    const userAssessments = assessments.filter(a => a.created_by === userEmail);
    console.log(`User ${userEmail} assessments:`, userAssessments);
    const completed = userAssessments.filter(a => a.status === 'completed').length;
    return completed > 0 ? 'Completed' : 'Not Started';
  };

  const filteredUsers = users?.filter(user => 
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {!filteredUsers || filteredUsers.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No users found</p>
          ) : (
            <div className="space-y-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-lg">{user.full_name || 'No name set'}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                          {user.role}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={getAssessmentStatus(user.email) === 'Completed' ? 'border-green-500 text-green-700 bg-green-50' : ''}
                        >
                          {getAssessmentStatus(user.email)}
                        </Badge>
                        <EmailLogModal userEmail={user.email} />
                      </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    Joined: {format(new Date(user.created_date), 'MMM d, yyyy')}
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