import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Mail, Home, BookOpen } from 'lucide-react';
import { createPageUrl } from '@/utils';
import CompassVisualization from '@/components/assessment/CompassVisualization';
import { CALLING_DATA } from '@/components/assessment/callingData';
import NamePrompt from '@/components/NamePrompt';

export default function Results() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const assessmentId = urlParams.get('id');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  
  const { data: currentUser } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me()
  });

  useEffect(() => {
    if (currentUser && (!currentUser.full_name || currentUser.full_name.trim() === '')) {
      setShowNamePrompt(true);
    }
  }, [currentUser]);

  const emailReportMutation = useMutation({
    mutationFn: async ({ email, primaryData, results }) => {
      const [primary, secondary, tertiary] = results.top_three;
      const emailBody = `
        <h2>Your Divine Design Assessment Results</h2>
        <p>You are <strong>Called to ${primaryData.label}</strong></p>
        <p>Your top 3 callings: ${primary}, ${secondary}, ${tertiary}</p>
        
        <h3>Primary Verse</h3>
        <p><em>"${primaryData.primaryVerse.text}"</em></p>
        <p>— ${primaryData.primaryVerse.reference}</p>
        
        <h3>Strengths to Steward</h3>
        <ul>
          ${primaryData.strengths.map(s => `<li>${s}</li>`).join('')}
        </ul>
        
        <h3>Growth Opportunities</h3>
        <ul>
          ${primaryData.tensions.map(t => `<li>${t}</li>`).join('')}
        </ul>
        
        <p>View your full report at: ${window.location.href}</p>
      `;
      
      return await base44.integrations.Core.SendEmail({
        to: email,
        subject: 'Your Divine Design Assessment Results',
        body: emailBody
      });
    },
    onSuccess: () => {
      toast.success('Report sent to your email!');
    },
    onError: () => {
      toast.error('Failed to send email. Please try again.');
    }
  });
  
  const { data: assessment, isLoading } = useQuery({
    queryKey: ['assessment-result', assessmentId],
    queryFn: async () => {
      if (assessmentId) {
        const assessments = await base44.entities.Assessment.filter({ id: assessmentId });
        if (assessments && assessments.length > 0) return assessments[0];
      }
      
      const assessments = await base44.entities.Assessment.filter(
        { status: 'completed' }, 
        '-completed_at', 
        1
      );
      if (!assessments || assessments.length === 0) {
        navigate(createPageUrl('Home'));
        return null;
      }
      return assessments[0];
    }
  });

  if (isLoading || !assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const results = assessment.results;
  const [primary, secondary, tertiary] = results.top_three;
  const primaryData = CALLING_DATA[primary];
  const secondaryData = CALLING_DATA[secondary];
  const tertiaryData = CALLING_DATA[tertiary];
  
  const firstName = currentUser?.full_name?.split(' ')[0] || '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <NamePrompt open={showNamePrompt} onComplete={() => setShowNamePrompt(false)} />
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            {firstName ? `${firstName}, Your Divine Design` : 'Your Divine Design'}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {firstName ? `${firstName}, God` : 'God'} designed you with a unique way of reflecting His character and serving His kingdom.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column - Compass */}
          <Card className="shadow-xl bg-white/95 backdrop-blur flex items-center justify-center p-8">
            <div className="text-center">
              <CompassVisualization results={results} size={360} />
              <div className="mt-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {firstName}, You Are Called to {primaryData.label}
                </h2>
                <p className="text-gray-600">
                  {firstName ? `${firstName}, your` : 'Your'} top 3 callings: <span className="font-semibold">{primary}</span>, <span className="font-semibold">{secondary}</span>, <span className="font-semibold">{tertiary}</span>
                </p>
              </div>
            </div>
          </Card>

          {/* Right Column - Overview */}
          <Card className="shadow-xl bg-white/95 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-2xl">{firstName ? `${firstName}, Your` : 'Your'} Calling Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg text-amber-600 mb-2">
                  {firstName}, Your Primary Calling: {primaryData.label}
                </h3>
                <p className="text-gray-700 leading-relaxed">{primaryData.description}</p>
              </div>
              
              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-800 mb-2">Supporting Callings:</h4>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium text-sky-600">{secondary}: {secondaryData.label}</span>
                    <p className="text-sm text-gray-600 mt-1">{secondaryData.shortDescription}</p>
                  </div>
                  <div>
                    <span className="font-medium text-sky-600">{tertiary}: {tertiaryData.label}</span>
                    <p className="text-sm text-gray-600 mt-1">{tertiaryData.shortDescription}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => window.print()}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => emailReportMutation.mutate({ 
                    email: currentUser?.email, 
                    primaryData, 
                    results 
                  })}
                  disabled={emailReportMutation.isPending || !currentUser?.email}
                >
                  {emailReportMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4 mr-2" />
                  )}
                  Email Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scripture Section */}
        <Card className="shadow-xl bg-white/95 backdrop-blur mb-8">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-amber-600" />
              Scripture for Your Calling
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-sky-50 border-l-4 border-sky-600 p-6 rounded-r">
              <p className="text-lg italic text-gray-700 leading-relaxed mb-2" style={{ fontFamily: 'Georgia, serif' }}>
                "{primaryData.primaryVerse.text}"
              </p>
              <p className="text-sm font-semibold text-gray-600">— {primaryData.primaryVerse.reference}</p>
            </div>
            
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-700 leading-relaxed">{primaryData.devotional}</p>
            </div>

            <div className="pt-4">
              <h4 className="font-semibold text-gray-800 mb-3">Supporting Verses:</h4>
              <div className="space-y-2">
                {primaryData.supportingVerses.map((verse, idx) => (
                  <div key={idx} className="text-sm text-gray-600 pl-4 border-l-2 border-gray-300">
                    <span className="italic">"{verse.text}"</span> — <span className="font-medium">{verse.reference}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Strengths & Growth */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-xl bg-white/95 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-2xl text-green-700">{firstName ? `${firstName}, Your` : 'Your'} Strengths to Steward</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">{firstName}, God has shaped you with:</p>
              <ul className="space-y-3">
                {primaryData.strengths.map((strength, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-gray-500 italic mt-4 pt-4 border-t">
                These are gifts to steward, not achievements to boast in.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-xl bg-white/95 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-2xl text-amber-700">Growth Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Every design has tensions. For you:</p>
              <ul className="space-y-3">
                {primaryData.tensions.map((tension, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                    <span className="text-gray-700">{tension}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t bg-amber-50 -mx-6 -mb-6 px-6 py-4 rounded-b">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Scripture invites you to:</span> {primaryData.growthInvitation}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Next Steps */}
        <Card className="shadow-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Next Steps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {primaryData.nextSteps.map((step, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <div>
                  <h4 className="font-semibold mb-1">{step.title}</h4>
                  <p className="text-blue-100">{step.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div className="text-center space-y-4">
          <Link to={createPageUrl('Home')}>
            <Button variant="outline" size="lg">
              <Home className="w-4 h-4 mr-2" />
              Return to Home
            </Button>
          </Link>
          
          <div className="pt-6 border-t max-w-3xl mx-auto">
            <p className="text-sm text-gray-600 leading-relaxed">
              This assessment reflects God's creative design, not a fixed personality type. Your identity is in Christ alone (Galatians 2:20).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}