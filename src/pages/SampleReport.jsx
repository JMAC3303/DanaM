import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Compass, Users, AlertTriangle, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { CALLING_DATA } from '@/components/assessment/callingData';
import CompassVisualization from '@/components/assessment/CompassVisualization';
import { SAMPLE_PROFILES } from './Samples';
import { createPageUrl } from '@/utils';

const CALLING_COLORS = {
  1: 'bg-rose-100 text-rose-700',
  2: 'bg-teal-100 text-teal-700',
  3: 'bg-amber-100 text-amber-700',
  4: 'bg-purple-100 text-purple-700',
  5: 'bg-blue-100 text-blue-700',
  6: 'bg-slate-100 text-slate-700',
  7: 'bg-orange-100 text-orange-700',
  8: 'bg-red-100 text-red-700',
  9: 'bg-green-100 text-green-700',
};

export default function SampleReport() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const profileId = urlParams.get('id');
  const [showComm, setShowComm] = useState(false);

  const profile = SAMPLE_PROFILES.find(p => p.id === profileId);

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
        <p>Sample not found.</p>
        <Button variant="outline" onClick={() => navigate('/Samples')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Samples
        </Button>
      </div>
    );
  }

  const results = { top_three: profile.top_three, number_scores: {} };
  const [primary, secondary, tertiary] = profile.top_three;
  const primaryData = CALLING_DATA[primary];
  const secondaryData = CALLING_DATA[secondary];
  const tertiaryData = CALLING_DATA[tertiary];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50">

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#1e3a5f] to-[#152c4a] text-white py-14 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/Samples')}
            className="flex items-center gap-2 text-blue-300 hover:text-white mb-6 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sample Reports
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-2xl">
              {profile.name[0]}
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{profile.name}'s Divine Design</h1>
              <p className="text-blue-200">{profile.tagline}</p>
            </div>
          </div>

          {/* Story Banner */}
          <div className="bg-white/10 rounded-xl p-5 mt-6 max-w-3xl">
            <p className="text-blue-100 leading-relaxed text-sm md:text-base italic">"{profile.story}"</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        {/* Compass + Overview */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="shadow-xl bg-white flex items-center justify-center p-8">
            <div className="text-center">
              <CompassVisualization results={results} size={320} />
              <div className="mt-6">
                <h2 className="text-xl font-bold text-gray-800 mb-1">
                  Called to {primaryData.label}
                </h2>
                <p className="text-gray-500 text-sm">
                  Top 3: <span className="font-semibold">#{primary}</span>, <span className="font-semibold">#{secondary}</span>, <span className="font-semibold">#{tertiary}</span>
                </p>
              </div>
            </div>
          </Card>

          <Card className="shadow-xl bg-white">
            <CardHeader>
              <CardTitle className="text-xl">Calling Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mb-2 inline-block ${CALLING_COLORS[primary]}`}>
                  Primary · #{primary}
                </span>
                <h3 className="font-bold text-lg text-[#1e3a5f]">{primaryData.label}</h3>
                <p className="text-gray-600 text-sm leading-relaxed mt-1">{primaryData.description}</p>
              </div>
              <div className="border-t pt-4 space-y-3">
                <h4 className="font-semibold text-gray-800 text-sm">Supporting Callings:</h4>
                <div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block ${CALLING_COLORS[secondary]}`}>#{secondary} · {secondaryData.label}</span>
                  <p className="text-xs text-gray-500 mt-1">{secondaryData.shortDescription}</p>
                </div>
                <div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block ${CALLING_COLORS[tertiary]}`}>#{tertiary} · {tertiaryData.label}</span>
                  <p className="text-xs text-gray-500 mt-1">{tertiaryData.shortDescription}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scripture */}
        <Card className="shadow-xl bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-600" />
              Scripture for This Calling
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-sky-50 border-l-4 border-sky-600 p-5 rounded-r">
              <p className="text-base italic text-gray-700 leading-relaxed mb-2" style={{ fontFamily: 'Georgia, serif' }}>
                "{primaryData.primaryVerse.text}"
              </p>
              <p className="text-sm font-semibold text-gray-600">— {primaryData.primaryVerse.reference}</p>
            </div>
            <p className="text-gray-700 leading-relaxed">{primaryData.devotional}</p>
            <div>
              <h4 className="font-semibold text-gray-800 mb-2 text-sm">Supporting Verses:</h4>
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

        {/* Strengths + Growth */}
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="shadow-xl bg-white">
            <CardHeader>
              <CardTitle className="text-green-700">Strengths to Steward</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {primaryData.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{s}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-gray-400 italic mt-4 pt-3 border-t">These are gifts to steward, not achievements to boast in.</p>
            </CardContent>
          </Card>

          <Card className="shadow-xl bg-white">
            <CardHeader>
              <CardTitle className="text-amber-700">Growth Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {primaryData.tensions.map((t, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{t}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t bg-amber-50 -mx-6 -mb-6 px-6 py-4 rounded-b">
                <p className="text-xs text-gray-700">
                  <span className="font-semibold">Scripture invites you to:</span> {primaryData.growthInvitation}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Warning Signs */}
        <Card className="shadow-xl bg-red-50 border-red-200 border-2">
          <CardHeader>
            <CardTitle className="text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Warning Signs: When Off Track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {primaryData.warningSigns.map((sign, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-sm">{sign}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Path of Obedience */}
        <Card className="shadow-xl bg-blue-50 border-blue-200 border-2">
          <CardHeader>
            <CardTitle className="text-blue-800 flex items-center gap-2">
              <Compass className="w-5 h-5" />
              Path of Obedience
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {primaryData.pathOfObedience.map((item, idx) => (
              <div key={idx} className="bg-white rounded-lg p-4 border-l-4 border-blue-600">
                <h4 className="font-semibold text-gray-900 mb-1 text-sm">{idx + 1}. {item.step}</h4>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Discipleship */}
        <Card className="shadow-xl bg-gradient-to-br from-purple-600 to-purple-700 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              The Non-Negotiable: Discipleship
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="font-bold">You cannot walk this path alone.</p>
            <div className="bg-white/10 rounded-lg p-5 space-y-2 text-sm text-purple-100">
              <p><span className="font-semibold text-white">Without a mentor:</span> You risk self-deception, creating your own calling, and missing warning signs.</p>
              <p><span className="font-semibold text-white">With a mentor:</span> You gain perspective, accountability, and wisdom from someone further along the path.</p>
            </div>
            <div className="pt-3 border-t border-purple-400">
              <h4 className="font-semibold mb-3">Next Steps for Finding a Mentor:</h4>
              <ul className="space-y-2 text-sm">
                {['Pray and ask God to reveal someone with mature faith', 'Look for someone 5–10 years ahead of you spiritually', 'Share your assessment results and ask for regular meetings', 'Be vulnerable about your struggles and growth areas'].map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 flex-shrink-0 mt-0.5" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Communication Compass (collapsible) */}
        <Card className="shadow-xl bg-sky-50 border-sky-300 border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sky-900">Communication Compass</CardTitle>
                <p className="text-sky-700 text-sm mt-1">How this calling shapes the way they communicate</p>
              </div>
              <Button
                onClick={() => setShowComm(c => !c)}
                className="bg-sky-600 hover:bg-sky-700 text-white"
              >
                {showComm ? <><ChevronUp className="w-4 h-4 mr-1" /> Hide</> : <><ChevronDown className="w-4 h-4 mr-1" /> Show</>}
              </Button>
            </div>
          </CardHeader>
          {showComm && (
            <CardContent className="space-y-3">
              {primaryData.communicationTips.map((item, idx) => (
                <div key={idx} className="bg-white rounded-lg p-4 border-l-4 border-sky-600">
                  <p className="text-gray-800 font-medium text-sm mb-1">{item.tip}</p>
                  <p className="text-xs italic text-sky-700">"{item.verse}"</p>
                </div>
              ))}
            </CardContent>
          )}
        </Card>

        {/* Next Steps */}
        <Card className="shadow-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white">
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {primaryData.nextSteps.map((step, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <div>
                  <h4 className="font-semibold mb-0.5">{step.title}</h4>
                  <p className="text-blue-100 text-sm">{step.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center py-6 space-y-4">
          <p className="text-gray-600 text-lg font-medium">Want to see what your own report looks like?</p>
          <Link to={createPageUrl('Home')}>
            <Button size="lg" className="bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white px-10">
              <Compass className="w-4 h-4 mr-2" /> Take the Free Assessment
            </Button>
          </Link>
          <div className="pt-4">
            <Link to="/Samples" className="text-sm text-gray-400 hover:text-gray-600">
              ← Back to all sample reports
            </Link>
          </div>
          <p className="text-xs text-gray-400 max-w-2xl mx-auto pt-2">
            This is a sample report for illustration purposes. Results are based on the actual Calling Navigator assessment framework.
            Your identity is in Christ alone (Galatians 2:20).
          </p>
        </div>

      </div>
    </div>
  );
}