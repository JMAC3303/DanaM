import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Users, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

export default function GroupJoin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [accessCode, setAccessCode] = useState('');
  const [joinedGroup, setJoinedGroup] = useState(null);

  const { data: currentUser } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me()
  });

  const joinGroupMutation = useMutation({
    mutationFn: async (code) => {
      const groups = await base44.entities.Group.filter({ access_code: code.toUpperCase() });
      
      if (!groups || groups.length === 0) {
        throw new Error('Invalid access code');
      }

      const group = groups[0];

      if (group.member_ids?.includes(currentUser.id)) {
        throw new Error('You are already a member of this group');
      }

      const updatedMemberIds = [...(group.member_ids || []), currentUser.id];
      await base44.entities.Group.update(group.id, {
        member_ids: updatedMemberIds
      });

      return group;
    },
    onSuccess: (group) => {
      queryClient.invalidateQueries(['my-groups']);
      setJoinedGroup(group);
      toast.success('Successfully joined the group!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to join group');
    }
  });

  const handleJoinGroup = () => {
    if (!accessCode.trim()) {
      toast.error('Please enter an access code');
      return;
    }
    joinGroupMutation.mutate(accessCode);
  };

  const goToPeerAssessment = () => {
    navigate(createPageUrl('PeerAssessment') + `?groupId=${joinedGroup.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Join a Group</h1>
          <p className="text-gray-600">Enter your group's access code to participate in peer assessments</p>
        </div>

        {!joinedGroup ? (
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#1e3a5f]" />
                Enter Access Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="accessCode">Group Access Code</Label>
                <Input
                  id="accessCode"
                  placeholder="e.g., ABC123"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  className="text-lg font-mono"
                  maxLength={6}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Your facilitator will provide you with this code
                </p>
              </div>
              <Button
                onClick={handleJoinGroup}
                disabled={joinGroupMutation.isPending || !accessCode.trim()}
                className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f]"
                size="lg"
              >
                {joinGroupMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Joining...
                  </>
                ) : (
                  'Join Group'
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl bg-green-50 border-green-200">
            <CardContent className="p-12 text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Successfully Joined!
              </h2>
              <p className="text-gray-700 mb-2">
                You've joined: <span className="font-semibold">{joinedGroup.name}</span>
              </p>
              <p className="text-gray-600 mb-6">
                {joinedGroup.organization_name}
              </p>
              <Button
                onClick={goToPeerAssessment}
                className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
                size="lg"
              >
                Start Peer Assessment
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}