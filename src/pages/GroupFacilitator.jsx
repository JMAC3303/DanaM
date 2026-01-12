import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function GroupFacilitator() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const groupId = urlParams.get('id');
  const [showFinalizeDialog, setShowFinalizeDialog] = useState(false);

  const { data: group, isLoading } = useQuery({
    queryKey: ['group', groupId],
    queryFn: async () => {
      const groups = await base44.entities.Group.filter({ id: groupId });
      return groups[0];
    },
    enabled: !!groupId
  });

  const { data: members } = useQuery({
    queryKey: ['group-members', groupId],
    queryFn: async () => {
      if (!group?.member_ids || group.member_ids.length === 0) return [];
      const allUsers = await base44.entities.User.list();
      return allUsers.filter(u => group.member_ids.includes(u.id));
    },
    enabled: !!group
  });

  const { data: peerAssessments } = useQuery({
    queryKey: ['peer-assessments', groupId],
    queryFn: async () => {
      return await base44.entities.PeerAssessment.filter({ group_id: groupId });
    },
    enabled: !!groupId
  });

  // Subscribe to real-time updates for members joining
  useEffect(() => {
    if (!groupId) return;
    
    const unsubscribe = base44.entities.Group.subscribe((event) => {
      if (event.data.id === groupId && event.type === 'update') {
        queryClient.invalidateQueries(['group', groupId]);
        queryClient.invalidateQueries(['group-members', groupId]);
      }
    });

    return unsubscribe;
  }, [groupId, queryClient]);

  // Subscribe to peer assessment updates
  useEffect(() => {
    if (!groupId) return;
    
    const unsubscribe = base44.entities.PeerAssessment.subscribe((event) => {
      if (event.data.group_id === groupId) {
        queryClient.invalidateQueries(['peer-assessments', groupId]);
      }
    });

    return unsubscribe;
  }, [groupId, queryClient]);

  const finalizeGroupMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Group.update(groupId, { status: 'finalized' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['group', groupId]);
      toast.success('Group assessment finalized!');
      setShowFinalizeDialog(false);
    }
  });

  const getAssessmentProgress = (memberId) => {
    if (!peerAssessments || !members) return { completed: 0, total: 0 };
    
    const assessorAssessments = peerAssessments.filter(
      pa => pa.assessor_user_id === memberId
    );
    
    const otherMembers = members.filter(m => m.id !== memberId);
    const completed = assessorAssessments.filter(pa => pa.status === 'completed').length;
    
    return { completed, total: otherMembers.length };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-700">Group not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allComplete = members && members.every(member => {
    const progress = getAssessmentProgress(member.id);
    return progress.completed === progress.total;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <AlertDialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finalize Group Assessment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to finalize this group assessment? Once finalized, members will be able to view their results, and no further changes can be made.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => finalizeGroupMutation.mutate()}
              className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
            >
              Finalize Assessment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl('GroupManagement'))}
            className="mb-4"
          >
            ← Back to Groups
          </Button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">{group.name}</h1>
          <p className="text-gray-600">{group.organization_name}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-[#1e3a5f]" />
                <div>
                  <p className="text-2xl font-bold">{members?.length || 0}</p>
                  <p className="text-sm text-gray-600">Members</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {allComplete ? members?.length || 0 : 0}/{members?.length || 0}
                  </p>
                  <p className="text-sm text-gray-600">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  group.status === 'finalized' 
                    ? 'bg-green-100'
                    : group.status === 'in_progress'
                    ? 'bg-blue-100'
                    : 'bg-gray-100'
                }`}>
                  <Clock className={`w-5 h-5 ${
                    group.status === 'finalized' 
                      ? 'text-green-600'
                      : group.status === 'in_progress'
                      ? 'text-blue-600'
                      : 'text-gray-600'
                  }`} />
                </div>
                <div>
                  <p className="text-lg font-semibold capitalize">{group.status}</p>
                  <p className="text-sm text-gray-600">Status</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {group.status !== 'finalized' && (
          <Card className="mb-8 bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-blue-900 mb-1">Assessment In Progress</p>
                  <p className="text-sm text-blue-800">
                    Members are currently assessing each other. Once all assessments are complete, you can finalize the group to allow members to view their results.
                  </p>
                </div>
                {allComplete && (
                  <Button
                    onClick={() => setShowFinalizeDialog(true)}
                    className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
                  >
                    Finalize Assessment
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Group Members</CardTitle>
          </CardHeader>
          <CardContent>
            {members && members.length > 0 ? (
              <div className="space-y-3">
                {members.map((member) => {
                  const progress = getAssessmentProgress(member.id);
                  const isComplete = progress.completed === progress.total;
                  
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold">
                          {member.full_name?.charAt(0) || member.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold">{member.full_name || member.email}</p>
                          <p className="text-sm text-gray-600">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {progress.completed}/{progress.total} assessments
                          </p>
                          <p className="text-xs text-gray-500">completed</p>
                        </div>
                        {isComplete ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <Clock className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No members have joined yet</p>
                <p className="text-sm text-gray-500 mt-2">
                  Share the access code: <span className="font-mono font-bold text-[#1e3a5f]">{group.access_code}</span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}