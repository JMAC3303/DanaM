import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Loader2, ArrowLeft, ArrowRight, CheckCircle, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { QUESTIONS } from '@/components/assessment/questions';
import { toast } from 'sonner';

export default function PeerAssessment() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const groupId = urlParams.get('groupId');
  
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [currentAssessmentId, setCurrentAssessmentId] = useState(null);

  const { data: currentUser } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me()
  });

  const { data: group } = useQuery({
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
      if (!group?.member_ids) return [];
      const allUsers = await base44.entities.User.list();
      return allUsers.filter(u => 
        group.member_ids.includes(u.id) && u.id !== currentUser?.id
      );
    },
    enabled: !!group && !!currentUser
  });

  const { data: myAssessments } = useQuery({
    queryKey: ['my-peer-assessments', groupId],
    queryFn: async () => {
      return await base44.entities.PeerAssessment.filter({
        group_id: groupId,
        assessor_user_id: currentUser.id
      });
    },
    enabled: !!groupId && !!currentUser
  });

  const createOrGetAssessmentMutation = useMutation({
    mutationFn: async (assessedUserId) => {
      const existing = myAssessments?.find(
        a => a.assessed_user_id === assessedUserId
      );
      
      if (existing) {
        const responsesObj = {};
        (existing.responses || []).forEach(r => {
          responsesObj[r.question_id] = r.score;
        });
        setResponses(responsesObj);
        return existing;
      }
      
      const newAssessment = await base44.entities.PeerAssessment.create({
        group_id: groupId,
        assessed_user_id: assessedUserId,
        assessor_user_id: currentUser.id,
        responses: [],
        status: 'in_progress'
      });
      
      setResponses({});
      return newAssessment;
    },
    onSuccess: (assessment) => {
      setCurrentAssessmentId(assessment.id);
      queryClient.invalidateQueries(['my-peer-assessments', groupId]);
    }
  });

  const updateAssessmentMutation = useMutation({
    mutationFn: async ({ assessmentId, data }) => {
      return await base44.entities.PeerAssessment.update(assessmentId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-peer-assessments', groupId]);
    }
  });

  useEffect(() => {
    if (selectedMemberId && currentUser) {
      createOrGetAssessmentMutation.mutate(selectedMemberId);
    }
  }, [selectedMemberId, currentUser]);

  const handleMemberSelect = (memberId) => {
    setSelectedMemberId(memberId);
    setCurrentQuestionIndex(0);
  };

  const handleResponseChange = (value) => {
    setResponses(prev => ({
      ...prev,
      [currentQuestionIndex]: parseInt(value)
    }));
  };

  const saveProgress = async (isComplete = false) => {
    if (!currentAssessmentId) return;

    const responsesArray = Object.entries(responses).map(([qId, score]) => ({
      question_id: parseInt(qId),
      score
    }));

    await updateAssessmentMutation.mutateAsync({
      assessmentId: currentAssessmentId,
      data: {
        responses: responsesArray,
        status: isComplete ? 'completed' : 'in_progress',
        ...(isComplete && { completed_at: new Date().toISOString() })
      }
    });
  };

  const handleNext = async () => {
    await saveProgress();
    
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      await saveProgress(true);
      toast.success('Assessment completed!');
      setSelectedMemberId(null);
      setCurrentQuestionIndex(0);
      setResponses({});
      setCurrentAssessmentId(null);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const getCompletionStatus = (memberId) => {
    const assessment = myAssessments?.find(a => a.assessed_user_id === memberId);
    return assessment?.status === 'completed';
  };

  if (!groupId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-gray-700">Invalid group link</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!selectedMemberId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Peer Assessment</h1>
            <p className="text-gray-600">Select a group member to assess</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {members && members.length > 0 ? (
              members.map((member) => {
                const isComplete = getCompletionStatus(member.id);
                
                return (
                  <Card
                    key={member.id}
                    className={`cursor-pointer hover:shadow-lg transition-shadow ${
                      isComplete ? 'bg-green-50 border-green-200' : ''
                    }`}
                    onClick={() => !isComplete && handleMemberSelect(member.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
                          {member.full_name?.charAt(0) || member.email.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-lg">{member.full_name || member.email}</p>
                          <p className="text-sm text-gray-600">{member.email}</p>
                        </div>
                        {isComplete && (
                          <CheckCircle className="w-8 h-8 text-green-600" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card className="col-span-2">
                <CardContent className="p-12 text-center">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No other members in this group yet</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  const selectedMember = members?.find(m => m.id === selectedMemberId);
  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / QUESTIONS.length) * 100;
  const currentResponse = responses[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Button
          variant="outline"
          onClick={() => {
            saveProgress();
            setSelectedMemberId(null);
            setCurrentQuestionIndex(0);
          }}
          className="mb-4"
        >
          ← Back to Member List
        </Button>

        <div className="mb-6 text-center">
          <p className="text-gray-600 mb-2">Assessing:</p>
          <h2 className="text-2xl font-bold text-gray-800">
            {selectedMember?.full_name || selectedMember?.email}
          </h2>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">
              Question {currentQuestionIndex + 1} of {QUESTIONS.length}
            </span>
            <span className="text-sm font-medium text-gray-600">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="shadow-xl">
          <CardContent className="p-8 md:p-12">
            <h3 className="text-2xl md:text-3xl font-semibold text-gray-800 text-center mb-12 leading-relaxed">
              {currentQuestion.text}
            </h3>

            <RadioGroup
              key={currentQuestionIndex}
              value={currentResponse?.toString()}
              onValueChange={handleResponseChange}
              className="space-y-4"
            >
              {[
                { value: '-2', label: 'Strongly Disagree' },
                { value: '-1', label: 'Disagree' },
                { value: '0', label: 'N/A (Not Assessed)' },
                { value: '1', label: 'Agree' },
                { value: '2', label: 'Strongly Agree' }
              ].map((option) => (
                <Label
                  key={option.value}
                  htmlFor={option.value}
                  className="flex items-center space-x-4 p-4 rounded-lg border-2 cursor-pointer transition-all hover:bg-sky-50 hover:border-sky-300"
                  style={{
                    borderColor: currentResponse?.toString() === option.value ? '#4A90E2' : '#E5E7EB',
                    backgroundColor: currentResponse?.toString() === option.value ? '#F0F9FF' : 'transparent'
                  }}
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <span className="text-lg font-medium text-gray-700 flex-1">
                    {option.label}
                  </span>
                </Label>
              ))}
            </RadioGroup>

            <div className="flex justify-between mt-12 gap-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentQuestionIndex === 0}
                className="px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>

              <Button
                onClick={handleNext}
                disabled={currentResponse === undefined || updateAssessmentMutation.isPending}
                className="bg-[#1e3a5f] hover:bg-[#2a4c6f] px-8"
              >
                {updateAssessmentMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {currentQuestionIndex === QUESTIONS.length - 1 ? 'Complete' : 'Next'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}