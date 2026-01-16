import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Eye, RefreshCw, Calendar, Compass, AlertTriangle, Trash2, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { CALLING_DATA } from '@/components/assessment/callingData';
import PremiumBenefitsModal from '@/components/PremiumBenefitsModal';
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

export default function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showWarning, setShowWarning] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  
  const { data: currentUser } = useQuery({
    queryKey: ['current-user-dashboard'],
    queryFn: () => base44.auth.me()
  });

  const { data: subscription } = useQuery({
    queryKey: ['user-subscription-dashboard', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return null;
      const subs = await base44.entities.Subscription.filter(
        { user_id: currentUser.id },
        '-created_date',
        1
      );
      return subs && subs.length > 0 ? subs[0] : null;
    },
    enabled: !!currentUser?.id
  });
  
  const { data: assessments, isLoading } = useQuery({
    queryKey: ['all-assessments'],
    queryFn: async () => {
      return await base44.entities.Assessment.filter(
        { status: 'completed' }, 
        '-completed_at'
      );
    }
  });

  const deleteInProgressMutation = useMutation({
    mutationFn: async () => {
      const inProgress = await base44.entities.Assessment.filter({ status: 'in_progress' });
      for (const assessment of inProgress) {
        await base44.entities.Assessment.delete(assessment.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['current-assessment']);
      setShowWarning(false);
      navigate(createPageUrl('Assessment'));
    }
  });

  const handleRetakeAssessment = () => {
    const isPremium = subscription && subscription.status === 'active';
    if (!isPremium && assessments && assessments.length > 0) {
      setShowPremiumModal(true);
      return;
    }
    if (assessments && assessments.length > 0) {
      setShowWarning(true);
    } else {
      deleteInProgressMutation.mutate();
    }
  };

  const confirmRetake = () => {
    deleteInProgressMutation.mutate();
  };

  const handleViewResult = (assessmentId) => {
    navigate(createPageUrl('Results') + `?id=${assessmentId}`);
  };

  const deleteAssessmentMutation = useMutation({
    mutationFn: async (assessmentId) => {
      const completedCount = assessments?.filter(a => a.status === 'completed').length || 0;
      const isPremium = subscription && subscription.status === 'active';

      // For free users deleting their only assessment
      if (!isPremium && completedCount === 1) {
        const confirmed = window.confirm(
          'This is your only assessment on the free plan. You won\'t be able to retake it unless you upgrade to Premium. Are you sure?'
        );
        if (!confirmed) throw new Error('Deletion cancelled');
      }

      return base44.entities.Assessment.delete(assessmentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['all-assessments']);
      setDeleteConfirm(null);
    },
    onError: (error) => {
      if (error.message !== 'Deletion cancelled') {
        toast.error('Failed to delete assessment');
      }
    }
  });

  const handleDeleteAssessment = (assessment) => {
    setDeleteConfirm(assessment);
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      deleteAssessmentMutation.mutate(deleteConfirm.id);
    }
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
      <PremiumBenefitsModal open={showPremiumModal} onOpenChange={setShowPremiumModal} />

      <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-6 h-6" />
              Reassessment Warning
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3 pt-2">
              <p className="text-base text-gray-700">
                Taking a new assessment will create a new set of results. Your previous results will remain saved and accessible, but you'll have a new primary result.
              </p>
              <p className="text-base text-gray-700">
                <strong>Consider this:</strong> Calling Discovery is designed to reveal how God uniquely wired you. Your core design doesn't change, though you may grow in understanding it over time.
              </p>
              <p className="text-sm text-gray-600 italic">
                We recommend waiting at least 6-12 months between assessments for meaningful insight.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmRetake}
              className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
            >
              Continue to Assessment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="w-6 h-6" />
              Delete Assessment
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3 pt-2">
              <p className="text-base text-gray-700">
                Are you sure you want to delete this assessment? This action cannot be undone.
              </p>
              {deleteConfirm && (
                <p className="text-sm text-gray-600">
                  Completed on {format(new Date(deleteConfirm.completed_at), 'MMMM d, yyyy')}
                </p>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteAssessmentMutation.isPending}
            >
              {deleteAssessmentMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6952bd59ea3e693c2dd871b9/8722a0fff_CallingNavigator1.png" 
              alt="Calling Navigator" 
              className="w-20 h-20"
            />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Your Dashboard
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            View your assessment results and track your spiritual growth journey.
          </p>
        </div>

        {assessments && assessments.length > 0 && (
          <div className="mb-8 flex justify-center gap-4 flex-wrap">
            <Button 
              onClick={handleRetakeAssessment}
              disabled={deleteInProgressMutation.isPending}
              className="bg-[#1e3a5f] hover:bg-[#2a4c6f] border-2 border-[#d4a04c]"
              size="lg"
            >
              {deleteInProgressMutation.isPending ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-5 h-5 mr-2" />
              )}
              Take New Assessment
            </Button>
            {subscription && subscription.status === 'active' ? (
              <Link to={createPageUrl('EncouragementEmails')}>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  size="lg"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  View Encouragement Emails
                </Button>
              </Link>
            ) : (
              <Button 
                onClick={() => setShowPremiumModal(true)}
                className="bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <Mail className="w-5 h-5 mr-2" />
                View Encouragement Emails
              </Button>
            )}
          </div>
        )}

        {assessments && assessments.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Assessment History</h2>
          </div>
        )}

        <div className="space-y-4">
          {assessments && assessments.length > 0 ? (
            assessments.map((assessment, index) => {
              const [primary, secondary, tertiary] = assessment.results.top_three;
              const primaryData = CALLING_DATA[primary];
              
              return (
                <Card key={assessment.id} className="shadow-lg hover:shadow-xl transition-shadow bg-white/95 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {index === 0 && (
                            <span className="bg-[#1e3a5f] text-white text-xs font-bold px-2 py-1 rounded border border-[#d4a04c]">
                              CURRENT
                            </span>
                          )}
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white font-bold text-lg">
                            {primary}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">
                              Called to {primaryData.label}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Top 3: {primary}, {secondary}, {tertiary}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-3">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Completed {format(new Date(assessment.completed_at), 'MMMM d, yyyy')}
                          </span>
                        </div>
                        </div>

                        <div className="flex gap-2">
                        <Button 
                          onClick={() => handleViewResult(assessment.id)}
                          className="bg-[#1e3a5f] hover:bg-[#2a4c6f] border border-[#5fb3d6]"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Report
                        </Button>
                        <Button 
                          onClick={() => handleDeleteAssessment(assessment)}
                          variant="outline"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        </div>
                        </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card className="shadow-lg bg-white/95 backdrop-blur">
              <CardContent className="p-12 text-center">
                <Compass className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg mb-6">
                  You haven't completed any assessments yet. Take your first Calling Discovery assessment to discover how God uniquely designed you.
                </p>
                <Button 
                  onClick={handleRetakeAssessment}
                  disabled={deleteInProgressMutation.isPending}
                  className="bg-[#1e3a5f] hover:bg-[#2a4c6f] border-2 border-[#d4a04c]" 
                  size="lg"
                >
                  {deleteInProgressMutation.isPending ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <Compass className="w-5 h-5 mr-2" />
                  )}
                  Take Your First Assessment
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}