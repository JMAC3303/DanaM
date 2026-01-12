import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Users, Copy, Check, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

export default function GroupManagement() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [facilitatorIsMemb, setFacilitatorIsMemb] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);

  const { data: currentUser } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me()
  });

  const { data: myGroups, isLoading } = useQuery({
    queryKey: ['my-groups'],
    queryFn: async () => {
      const groups = await base44.entities.Group.list('-created_date');
      return groups.filter(g => 
        g.admin_user_id === currentUser?.id || 
        g.facilitator_ids?.includes(currentUser?.id)
      );
    },
    enabled: !!currentUser
  });

  const generateAccessCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const createGroupMutation = useMutation({
    mutationFn: async (groupData) => {
      return await base44.entities.Group.create(groupData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-groups']);
      setShowCreateForm(false);
      setGroupName('');
      setOrganizationName('');
      setFacilitatorIsMemb(false);
      toast.success('Group created successfully!');
    }
  });

  const handleCreateGroup = () => {
    if (!groupName.trim() || !organizationName.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const accessCode = generateAccessCode();
    createGroupMutation.mutate({
      name: groupName,
      organization_name: organizationName,
      access_code: accessCode,
      admin_user_id: currentUser.id,
      facilitator_ids: [currentUser.id],
      member_ids: facilitatorIsMemb ? [currentUser.id] : [],
      facilitator_is_member: facilitatorIsMemb,
      status: 'active'
    });
  };

  const copyAccessCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success('Access code copied!');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const viewGroup = (groupId) => {
    navigate(createPageUrl('GroupFacilitator') + `?id=${groupId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Group Management</h1>
            <p className="text-gray-600">Create and manage peer assessment groups</p>
          </div>
          <Button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Group
          </Button>
        </div>

        {showCreateForm && (
          <Card className="mb-8 shadow-lg">
            <CardHeader>
              <CardTitle>Create New Group</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="groupName">Group Name *</Label>
                <Input
                  id="groupName"
                  placeholder="e.g., Men's Group, Bible Study Group"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="orgName">Organization Name *</Label>
                <Input
                  id="orgName"
                  placeholder="e.g., The Bridge Community Church"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="facilitatorMember"
                  checked={facilitatorIsMemb}
                  onChange={(e) => setFacilitatorIsMemb(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="facilitatorMember" className="cursor-pointer">
                  I will participate as a member in this group
                </Label>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={handleCreateGroup}
                  disabled={createGroupMutation.isPending}
                  className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
                >
                  {createGroupMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  Create Group
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {myGroups && myGroups.length > 0 ? (
            myGroups.map((group) => (
              <Card key={group.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#1e3a5f]" />
                    {group.name}
                  </CardTitle>
                  <p className="text-sm text-gray-600">{group.organization_name}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Access Code</p>
                      <p className="text-lg font-mono font-bold text-[#1e3a5f]">
                        {group.access_code}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyAccessCode(group.access_code)}
                    >
                      {copiedCode === group.access_code ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {group.member_ids?.length || 0} members
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      group.status === 'finalized' 
                        ? 'bg-green-100 text-green-700'
                        : group.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {group.status}
                    </span>
                  </div>
                  <Button
                    onClick={() => viewGroup(group.id)}
                    className="w-full"
                    variant="outline"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Group
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-2 shadow-lg">
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">
                  You haven't created any groups yet. Create your first group to get started with peer assessments.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}