import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Mail, Home, BookOpen, AlertTriangle, Compass, Users, Check, ChevronDown, ChevronUp, Save, Lock } from 'lucide-react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction } from "@/components/ui/alert-dialog";
import { createPageUrl } from '@/utils';
import { Textarea } from '@/components/ui/textarea';
import CompassVisualization from '@/components/assessment/CompassVisualization';
import { CALLING_DATA } from '@/components/assessment/callingData';
import NamePrompt from '@/components/NamePrompt';
import BibleHeroCard from '@/components/BibleHeroCard';

export default function Results() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const assessmentId = urlParams.get('id');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [showBibleHeroes, setShowBibleHeroes] = useState(false);
  const [showCommunicationTips, setShowCommunicationTips] = useState(false);
  const [notes, setNotes] = useState('');
  const [notesChanged, setNotesChanged] = useState(false);
  const [showEmailSentDialog, setShowEmailSentDialog] = useState(false);
  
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
      setShowEmailSentDialog(true);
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
    },
    onSuccess: (data) => {
      if (data?.notes) setNotes(data.notes);
    }
  });

  const updateNotesMutation = useMutation({
    mutationFn: async (notesText) => {
      return await base44.entities.Assessment.update(assessment.id, { notes: notesText });
    },
    onSuccess: () => {
      setNotesChanged(false);
      toast.success('Notes saved successfully');
      queryClient.invalidateQueries(['assessment-result']);
    },
    onError: () => {
      toast.error('Failed to save notes');
    }
  });

  const { data: subscription } = useQuery({
    queryKey: ['user-subscription', currentUser?.id],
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

  const { data: allBibleHeroes } = useQuery({
    queryKey: ['bible-heroes'],
    queryFn: () => base44.entities.BibleHero.list(),
    enabled: !!assessment
  });

  // Find matching Bible Heroes - must be before early return to follow hooks rules
  const matchedHeroes = React.useMemo(() => {
    if (!assessment || !allBibleHeroes || allBibleHeroes.length === 0) return [];
    
    const results = assessment.results;
    const [primary, secondary, tertiary] = results.top_three;
    const heroes = [];
    
    // Find hero matching primary calling
    const primaryHero = allBibleHeroes.find(h => h.primary_calling_number === primary);
    if (primaryHero) heroes.push({ hero: primaryHero, callingNumber: primary });
    
    // Find heroes for secondary and tertiary callings (excluding already matched heroes)
    const remainingHeroes = allBibleHeroes.filter(h => h.id !== primaryHero?.id);
    
    const secondaryHero = remainingHeroes.find(h => 
      h.primary_calling_number === secondary || 
      h.supporting_calling_numbers?.includes(secondary)
    );
    if (secondaryHero) heroes.push({ hero: secondaryHero, callingNumber: secondary });
    
    const tertiaryHero = remainingHeroes.filter(h => h.id !== secondaryHero?.id).find(h => 
      h.primary_calling_number === tertiary || 
      h.supporting_calling_numbers?.includes(tertiary)
    );
    if (tertiaryHero) heroes.push({ hero: tertiaryHero, callingNumber: tertiary });
    
    return heroes;
  }, [allBibleHeroes, assessment]);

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

  const handleNotesChange = (newNotes) => {
    setNotes(newNotes);
    setNotesChanged(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <NamePrompt open={showNamePrompt} onComplete={() => setShowNamePrompt(false)} />
      
      <AlertDialog open={showEmailSentDialog} onOpenChange={setShowEmailSentDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-green-600" />
              Email Sent Successfully!
            </AlertDialogTitle>
            <AlertDialogDescription>
              Your Divine Design Assessment report has been sent to {currentUser?.email}. Check your inbox to review your results.
              <br /><br />
              <strong>Note:</strong> If you don't see the email, please check your spam or junk folder.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="bg-blue-600 hover:bg-blue-700">
              Got it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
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

        {/* Warning Signs */}
        <Card className="shadow-xl bg-red-50 border-red-200 border-2 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              Warning Signs: When You're Off Track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">
              Watch for these signs that you may be creating your own calling instead of following God's:
            </p>
            <ul className="space-y-3">
              {primaryData.warningSigns.map((sign, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{sign}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-red-200 bg-white -mx-6 -mb-6 px-6 py-4 rounded-b">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Remember:</span> These warning signs aren't condemnation—they're invitations to return to God's design for you. Confess them to your mentor and realign with His calling.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Path of Obedience */}
        <Card className="shadow-xl bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200 border-2 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-blue-800 flex items-center gap-2">
              <Compass className="w-6 h-6" />
              {firstName ? `${firstName}, Your` : 'Your'} Path of Obedience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-6">
              Living into your calling isn't about self-improvement—it's about surrendering to God's design. Here's how to walk in obedience:
            </p>
            <div className="space-y-4">
              {primaryData.pathOfObedience.map((item, idx) => (
                <div key={idx} className="bg-white rounded-lg p-4 border-l-4 border-blue-600">
                  <h4 className="font-semibold text-gray-900 mb-2">{idx + 1}. {item.step}</h4>
                  <p className="text-gray-700">{item.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Discipleship & Mentorship */}
        <Card className="shadow-xl bg-gradient-to-br from-purple-600 to-purple-700 text-white mb-8">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Users className="w-6 h-6" />
              The Non-Negotiable: Discipleship
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">
              <span className="font-bold">You cannot walk this path alone.</span> God designed you to grow in community, and every believer needs a trusted mentor.
            </p>
            <div className="bg-white/10 backdrop-blur rounded-lg p-6 space-y-3">
              <p className="text-purple-100">
                <span className="font-semibold">Without a mentor:</span> You risk self-deception, creating your own calling, and missing warning signs that you're off track.
              </p>
              <p className="text-purple-100">
                <span className="font-semibold">With a mentor:</span> You gain perspective, accountability, encouragement, and wisdom from someone further along the path.
              </p>
            </div>
            <div className="pt-4 border-t border-purple-400">
              <h4 className="font-semibold text-lg mb-3">Next Steps for Finding a Mentor:</h4>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>Pray and ask God to show you someone who exemplifies mature faith</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>Look for someone 5-10 years ahead of you spiritually</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>Share your assessment results with them and ask for regular meetings</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>Be vulnerable about your struggles, warning signs, and growth areas</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Communication Tips Section */}
        <Card className="shadow-2xl bg-gradient-to-br from-sky-100 via-blue-50 to-sky-50 border-sky-400 border-4 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-sky-200/20 rounded-full blur-3xl -mr-32 -mt-32" />
          <CardHeader className="relative">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl text-sky-900 mb-2">
                  Communication Compass
                </CardTitle>
                <p className="text-sky-700 font-medium">
                  Discover how your calling shapes the way you communicate
                </p>
              </div>
              {subscription && subscription.status === 'active' ? (
                <Button
                  onClick={() => setShowCommunicationTips(!showCommunicationTips)}
                  className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-3 text-lg shadow-lg shrink-0"
                >
                  {showCommunicationTips ? (
                    <>
                      <ChevronUp className="w-5 h-5 mr-2" />
                      Hide Tips
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-5 h-5 mr-2" />
                      Discover How You Communicate
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={() => window.location.href = createPageUrl('Support')}
                  className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-3 text-lg shadow-lg shrink-0"
                >
                  <Lock className="w-4 h-4 mr-2" />
                  UNLOCK WITH PREMIUM
                </Button>
              )}
            </div>
          </CardHeader>
          {subscription && subscription.status === 'active' && showCommunicationTips && (
            <CardContent className="space-y-6">
              <p className="text-gray-700 leading-relaxed">
                Your unique calling shapes how you communicate. Understanding these tendencies helps you connect more effectively with others.
              </p>

              {/* Compass Visualization */}
              <div className="flex justify-center my-8">
                <CompassVisualization results={results} size={280} />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Primary Calling Communication Tips */}
                <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-xl p-6 border-2 border-sky-300 md:col-span-2">
                  <h3 className="text-xl font-bold text-sky-900 mb-4">
                    As "{primaryData.label}" ({primary}), you must be careful of:
                  </h3>
                  <div className="space-y-3">
                    {primaryData.communicationTips.map((item, idx) => (
                      <div key={idx} className="bg-white rounded-lg p-4 border-l-4 border-sky-600">
                        <p className="text-gray-800 font-medium mb-2">{item.tip}</p>
                        <p className="text-sm italic text-sky-700">
                          "{item.verse}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Secondary Calling Communication Tips */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-300">
                  <h3 className="text-xl font-bold text-blue-900 mb-4">
                    With "{secondaryData.label}" ({secondary}) as a supporting calling:
                  </h3>
                  <div className="space-y-3">
                    {secondaryData.communicationTips.map((item, idx) => (
                      <div key={idx} className="bg-white rounded-lg p-4 border-l-4 border-blue-600">
                        <p className="text-gray-800 font-medium mb-2">{item.tip}</p>
                        <p className="text-sm italic text-blue-700">
                          "{item.verse}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tertiary Calling Communication Tips */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border-2 border-indigo-300">
                  <h3 className="text-xl font-bold text-indigo-900 mb-4">
                    With "{tertiaryData.label}" ({tertiary}) also influencing you:
                  </h3>
                  <div className="space-y-3">
                    {tertiaryData.communicationTips.map((item, idx) => (
                      <div key={idx} className="bg-white rounded-lg p-4 border-l-4 border-indigo-600">
                        <p className="text-gray-800 font-medium mb-2">{item.tip}</p>
                        <p className="text-sm italic text-indigo-700">
                          "{item.verse}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 border-l-4 border-sky-600 mt-6">
                <h4 className="font-semibold text-sky-900 mb-2">Remember:</h4>
                <p className="text-gray-700">
                  These aren't weaknesses—they're growth edges. 
                  God uses even our communication challenges to shape us into Christ's likeness. Share these tips with those close to you 
                  and invite their feedback as you grow.
                </p>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Bible Heroes Section */}
        {matchedHeroes.length > 0 && (
          <Card className="shadow-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-amber-50 border-amber-400 border-4 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/20 rounded-full blur-3xl -mr-32 -mt-32" />
            <CardHeader className="relative">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl text-amber-900 mb-2">
                    What Bible Hero Are You Most Like?
                  </CardTitle>
                  <p className="text-amber-700 font-medium">
                    Discover biblical figures who share your divine design
                  </p>
                </div>
                {subscription && subscription.status === 'active' ? (
                  <Button
                    onClick={() => setShowBibleHeroes(!showBibleHeroes)}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 text-lg shadow-lg shrink-0"
                  >
                      {showBibleHeroes ? (
                      <>
                        <ChevronUp className="w-5 h-5 mr-2" />
                        Hide Heroes
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-5 h-5 mr-2" />
                        Discover Your Heroes
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={() => window.location.href = createPageUrl('Support')}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 text-lg shadow-lg shrink-0"
                  >
                    <Lock className="w-4 h-4 mr-2" />
                    UNLOCK WITH PREMIUM
                  </Button>
                )}
              </div>
            </CardHeader>
            {subscription && subscription.status === 'active' && showBibleHeroes && (
              <CardContent className="space-y-6">
                <p className="text-gray-700 leading-relaxed">
                  Based on your top calling and supporting callings, you share remarkable similarities with these heroes of the faith. 
                  See how God used their unique design to accomplish His purposes—and how He wants to use yours.
                </p>
                
                <div className="grid md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {matchedHeroes.map((match, idx) => (
                    <BibleHeroCard 
                      key={idx} 
                      hero={match.hero} 
                      callingNumber={match.callingNumber}
                    />
                  ))}
                </div>

                <div className="bg-white rounded-lg p-6 border-l-4 border-amber-600 mt-6">
                  <h4 className="font-semibold text-amber-900 mb-2">Remember:</h4>
                  <p className="text-gray-700">
                    These heroes weren't perfect—they had the same struggles, failures, and tensions you do. 
                    What made them heroes wasn't their strength, but their willingness to let God use their design for His purposes. 
                    The same God who worked through them is ready to work through you.
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        )}

        {/* Assessment Notes - Premium Feature */}
        {subscription && subscription.status === 'active' ? (
         <Card className="shadow-xl bg-white/95 backdrop-blur mb-8">
           <CardHeader>
             <CardTitle>Personal Notes</CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
             <Textarea
               value={notes}
               onChange={(e) => handleNotesChange(e.target.value)}
               placeholder="Add notes about what was happening in your life during this assessment. This helps you track your journey and context over time."
               className="min-h-24"
             />
             <Button
               onClick={() => updateNotesMutation.mutate(notes)}
               disabled={!notesChanged || updateNotesMutation.isPending}
               className="bg-blue-600 hover:bg-blue-700"
             >
               {updateNotesMutation.isPending ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                   Saving...
                 </>
               ) : (
                 <>
                   <Save className="w-4 h-4 mr-2" />
                   Save Notes
                 </>
               )}
             </Button>
           </CardContent>
         </Card>
        ) : (
         <Card className="shadow-xl bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200 border-2 mb-8">
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <Lock className="w-5 h-5 text-blue-600" />
               Personal Notes
             </CardTitle>
           </CardHeader>
           <CardContent>
             <p className="text-gray-700 mb-4">Save personal notes about your assessment journey and context.</p>
             <Button
               onClick={() => window.location.href = createPageUrl('Support')}
                 className="bg-blue-600 hover:bg-blue-700"
             >
               <Lock className="w-4 h-4 mr-2" />
               UNLOCK WITH PREMIUM
             </Button>
           </CardContent>
         </Card>
        )}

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