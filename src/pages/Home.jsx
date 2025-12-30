import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Compass, Check, AlertTriangle, Users, BookOpen, Target } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function Home() {
  const navigate = useNavigate();
  
  const { data: hasCompletedAssessment } = useQuery({
    queryKey: ['has-completed-assessment'],
    queryFn: async () => {
      const assessments = await base44.entities.Assessment.filter(
        { status: 'completed' }, 
        '-completed_at', 
        1
      );
      return assessments && assessments.length > 0;
    }
  });

  const handleDiscoverYourCalling = async () => {
    const isAuthenticated = await base44.auth.isAuthenticated();
    
    if (!isAuthenticated) {
      base44.auth.redirectToLogin(window.location.pathname);
      return;
    }
    
    if (hasCompletedAssessment) {
      navigate(createPageUrl('Dashboard'));
    } else {
      navigate(createPageUrl('Assessment'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 relative overflow-hidden">
      {/* Elegant decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-[#d4a04c]/10 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-[#1e3a5f]/10 to-transparent rounded-full blur-3xl"></div>

      {/* Hero Section - The Problem */}
      <section className="py-20 px-4 relative">
        <div className="max-w-4xl mx-auto text-center">

          <img 
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6952bd59ea3e693c2dd871b9/8722a0fff_CallingNavigator1.png" 
            alt="Calling Navigator" 
            className="w-32 h-32 mx-auto mb-8 drop-shadow-2xl"
          />
          <div className="inline-block mb-4 px-6 py-2 bg-gradient-to-r from-[#d4a04c]/20 to-[#1e3a5f]/20 rounded-full border border-[#d4a04c]/30">
            <p className="text-sm font-semibold text-[#1e3a5f] tracking-wide">CREATED BY THE KING</p>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 relative">
            <span className="relative">
              Struggling to Understand Your God-Given Purpose?
              <svg className="absolute -top-8 -right-8 w-16 h-16 text-[#d4a04c]/20" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
              </svg>
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed">
            Many believers wrestle with confusion about their calling, unsure how God uniquely designed them to serve His kingdom.
          </p>
          <p className="text-lg text-gray-700 mb-10">
            Without clarity on your divine design, you risk wasting years pursuing paths that drain rather than energize you—or worse, creating a calling of your own instead of following God's.
          </p>
          <Button 
            size="lg" 
            className="bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white text-lg px-8 py-6 shadow-xl border-2 border-[#d4a04c]"
            onClick={handleDiscoverYourCalling}
          >
            Discover Your Calling
          </Button>
          {hasCompletedAssessment && (
            <div className="mt-4">
              <Link to={createPageUrl('Dashboard')}>
                <Button variant="outline" size="lg" className="text-base">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* The Solution */}
      <section className="py-16 px-4 bg-white/80 relative">
        {/* Decorative corner elements */}
        <div className="absolute top-0 left-0 w-32 h-32 border-t-4 border-l-4 border-[#d4a04c]/30 rounded-tl-3xl"></div>
        <div className="absolute top-0 right-0 w-32 h-32 border-t-4 border-r-4 border-[#d4a04c]/30 rounded-tr-3xl"></div>

        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-12">
            {/* Royal divider */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-24 h-px bg-gradient-to-r from-transparent to-[#d4a04c]"></div>
              <div className="w-2 h-2 rounded-full bg-[#d4a04c]"></div>
              <div className="w-24 h-px bg-gradient-to-l from-transparent to-[#d4a04c]"></div>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Introducing Calling Navigator
            </h2>
            <p className="text-xl text-gray-600">
              Calling Discovery: The first enneagram-style assessment rooted in Scripture to help you discover how God uniquely designed you.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 duration-300 border-t-4 border-t-[#d4a04c] relative overflow-hidden">
              {/* Vintage Map Corner Decorations */}
              <div className="absolute top-0 left-0 w-16 h-16 opacity-20 pointer-events-none">
                <svg viewBox="0 0 100 100" className="text-[#8B7355]">
                  <path d="M0,0 L100,0 L100,20 Q50,25 0,20 Z" fill="currentColor" />
                  <path d="M0,0 L20,0 L20,100 Q15,50 20,0 Z" fill="currentColor" />
                  <circle cx="15" cy="15" r="3" fill="currentColor" />
                  <line x1="25" y1="5" x2="35" y2="5" stroke="currentColor" strokeWidth="1" />
                  <line x1="5" y1="25" x2="5" y2="35" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 opacity-20 pointer-events-none transform scale-x-[-1]">
                <svg viewBox="0 0 100 100" className="text-[#8B7355]">
                  <path d="M0,0 L100,0 L100,20 Q50,25 0,20 Z" fill="currentColor" />
                  <path d="M0,0 L20,0 L20,100 Q15,50 20,0 Z" fill="currentColor" />
                  <circle cx="15" cy="15" r="3" fill="currentColor" />
                  <line x1="25" y1="5" x2="35" y2="5" stroke="currentColor" strokeWidth="1" />
                  <line x1="5" y1="25" x2="5" y2="35" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#5fb3d6]/20 to-[#d4a04c]/20 rounded-full flex items-center justify-center mb-4 ring-4 ring-[#5fb3d6]/10">
                  <Compass className="w-6 h-6 text-[#1e3a5f]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Discover Your Design</h3>
                <p className="text-gray-600">
                  Take a 15-minute biblically-grounded assessment to uncover your primary calling and how God wired you to reflect His character.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 duration-300 border-t-4 border-t-[#d4a04c] relative overflow-hidden">
              {/* Vintage Map Corner Decorations */}
              <div className="absolute top-0 left-0 w-16 h-16 opacity-20 pointer-events-none">
                <svg viewBox="0 0 100 100" className="text-[#8B7355]">
                  <path d="M0,0 L100,0 L100,20 Q50,25 0,20 Z" fill="currentColor" />
                  <path d="M0,0 L20,0 L20,100 Q15,50 20,0 Z" fill="currentColor" />
                  <circle cx="15" cy="15" r="3" fill="currentColor" />
                  <line x1="25" y1="5" x2="35" y2="5" stroke="currentColor" strokeWidth="1" />
                  <line x1="5" y1="25" x2="5" y2="35" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 opacity-20 pointer-events-none transform scale-x-[-1]">
                <svg viewBox="0 0 100 100" className="text-[#8B7355]">
                  <path d="M0,0 L100,0 L100,20 Q50,25 0,20 Z" fill="currentColor" />
                  <path d="M0,0 L20,0 L20,100 Q15,50 20,0 Z" fill="currentColor" />
                  <circle cx="15" cy="15" r="3" fill="currentColor" />
                  <line x1="25" y1="5" x2="35" y2="5" stroke="currentColor" strokeWidth="1" />
                  <line x1="5" y1="25" x2="5" y2="35" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#d4a04c]/20 to-[#1e3a5f]/20 rounded-full flex items-center justify-center mb-4 ring-4 ring-[#d4a04c]/10">
                  <Target className="w-6 h-6 text-[#d4a04c]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Walk in Obedience</h3>
                <p className="text-gray-600">
                  Get a personalized Path of Obedience with Scripture-based guidance to align your life with God's calling, not your own.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 duration-300 border-t-4 border-t-[#d4a04c] relative overflow-hidden">
              {/* Vintage Map Corner Decorations */}
              <div className="absolute top-0 left-0 w-16 h-16 opacity-20 pointer-events-none">
                <svg viewBox="0 0 100 100" className="text-[#8B7355]">
                  <path d="M0,0 L100,0 L100,20 Q50,25 0,20 Z" fill="currentColor" />
                  <path d="M0,0 L20,0 L20,100 Q15,50 20,0 Z" fill="currentColor" />
                  <circle cx="15" cy="15" r="3" fill="currentColor" />
                  <line x1="25" y1="5" x2="35" y2="5" stroke="currentColor" strokeWidth="1" />
                  <line x1="5" y1="25" x2="5" y2="35" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 opacity-20 pointer-events-none transform scale-x-[-1]">
                <svg viewBox="0 0 100 100" className="text-[#8B7355]">
                  <path d="M0,0 L100,0 L100,20 Q50,25 0,20 Z" fill="currentColor" />
                  <path d="M0,0 L20,0 L20,100 Q15,50 20,0 Z" fill="currentColor" />
                  <circle cx="15" cy="15" r="3" fill="currentColor" />
                  <line x1="25" y1="5" x2="35" y2="5" stroke="currentColor" strokeWidth="1" />
                  <line x1="5" y1="25" x2="5" y2="35" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#5fb3d6]/20 to-[#d4a04c]/20 rounded-full flex items-center justify-center mb-4 ring-4 ring-[#5fb3d6]/10">
                  <Users className="w-6 h-6 text-[#5fb3d6]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Grow with Mentorship</h3>
                <p className="text-gray-600">
                  Learn how to steward your calling through discipleship with warning signs to keep you on track and resources for mentorship.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 relative">
        {/* Elegant Compass Rose Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-5">
          <svg width="600" height="600" viewBox="0 0 200 200" className="text-[#1e3a5f]">
            {/* Outer circle */}
            <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <circle cx="100" cy="100" r="50" fill="none" stroke="currentColor" strokeWidth="0.5" />

            {/* Main compass points */}
            <path d="M100 10 L105 95 L100 100 L95 95 Z" fill="currentColor" />
            <path d="M100 190 L105 105 L100 100 L95 105 Z" fill="currentColor" opacity="0.6" />
            <path d="M190 100 L105 105 L100 100 L105 95 Z" fill="currentColor" opacity="0.6" />
            <path d="M10 100 L95 105 L100 100 L95 95 Z" fill="currentColor" opacity="0.6" />

            {/* Diagonal points */}
            <path d="M160 40 L105 98 L100 100 L98 95 Z" fill="currentColor" opacity="0.4" />
            <path d="M40 160 L95 102 L100 100 L102 105 Z" fill="currentColor" opacity="0.4" />
            <path d="M160 160 L102 105 L100 100 L105 102 Z" fill="currentColor" opacity="0.4" />
            <path d="M40 40 L98 95 L100 100 L95 98 Z" fill="currentColor" opacity="0.4" />

            {/* Center circle */}
            <circle cx="100" cy="100" r="5" fill="currentColor" />

            {/* Decorative tick marks */}
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30 - 90) * Math.PI / 180;
              const x1 = 100 + 85 * Math.cos(angle);
              const y1 = 100 + 85 * Math.sin(angle);
              const x2 = 100 + 90 * Math.cos(angle);
              const y2 = 100 + 90 * Math.sin(angle);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="0.5" />;
            })}
          </svg>
        </div>

        <div className="max-w-4xl mx-auto relative">
          <div className="text-center mb-12">
            <div className="inline-block mb-4 px-6 py-2 bg-gradient-to-r from-[#d4a04c]/10 to-transparent rounded-full">
              <p className="text-sm font-semibold text-[#1e3a5f] tracking-wide">YOUR ROYAL INVITATION</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            Your Journey in 3 Simple Steps
          </h2>

          <div className="space-y-8">
            <div className="flex gap-6 items-start group">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] text-white rounded-full flex items-center justify-center font-bold text-xl border-2 border-[#d4a04c] shadow-lg group-hover:scale-110 transition-transform duration-300">
                1
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">Take the Assessment</h3>
                <p className="text-gray-600 text-lg">
                  Answer 72 carefully crafted questions based on Scripture and decades of research on how God uniquely shapes His people.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start group">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] text-white rounded-full flex items-center justify-center font-bold text-xl border-2 border-[#d4a04c] shadow-lg group-hover:scale-110 transition-transform duration-300">
                2
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">Get Your Personalized Report</h3>
                <p className="text-gray-600 text-lg">
                  Receive a comprehensive report revealing your primary calling, strengths to steward, growth opportunities, warning signs, and your Path of Obedience.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start group">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] text-white rounded-full flex items-center justify-center font-bold text-xl border-2 border-[#d4a04c] shadow-lg group-hover:scale-110 transition-transform duration-300">
                3
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">Walk It Out with a Mentor</h3>
                <p className="text-gray-600 text-lg">
                  Share your results with a trusted mentor or discipleship partner who can help you live into your calling with accountability and wisdom.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Button 
              size="lg" 
              className="bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white text-lg px-8 py-6 shadow-xl border-2 border-[#d4a04c]"
              onClick={handleDiscoverYourCalling}
            >
              Discover Your Calling
            </Button>
          </div>
        </div>
      </section>

      {/* What You'll Learn */}
      <section className="py-16 px-4 bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] text-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">
            What Your Report Includes
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              "Your unique calling and how you reflect God's character",
              "Biblical foundation with verses specific to your design",
              "Strengths to steward for kingdom impact",
              "Growth opportunities rooted in Scripture",
              "Warning signs to help you stay on track",
              "Path of Obedience with practical next steps",
              "Discipleship guidance and mentorship resources",
              "Personalized devotional and prayer prompts"
            ].map((item, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <Check className="w-6 h-6 flex-shrink-0 mt-1" />
                <span className="text-lg">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Stakes */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-[#d4a04c]/10 border-[#d4a04c] border-2 shadow-xl">
            <CardContent className="pt-6">
              <div className="flex gap-4 items-start mb-4">
                <AlertTriangle className="w-8 h-8 text-[#d4a04c] flex-shrink-0" />
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Don't Create Your Own Calling</h3>
                  <p className="text-gray-700 text-lg leading-relaxed mb-4">
                    The biggest danger isn't failing to find your calling—it's creating one yourself. Without understanding how God designed you, you risk building a ministry or career that looks successful but isn't aligned with His purposes for your life.
                  </p>
                  <p className="text-gray-700 text-lg leading-relaxed">
                    Calling Navigator helps you discover God's design for you, not invent your own. With built-in accountability through discipleship and mentorship guidance, you'll stay anchored to His will.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-900 to-gray-800 text-white relative overflow-hidden">

        <div className="max-w-4xl mx-auto text-center relative">
          {/* Elegant frame around logo */}
          <div className="inline-block mb-6 p-6 rounded-full bg-gradient-to-br from-[#d4a04c]/20 to-transparent">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6952bd59ea3e693c2dd871b9/8722a0fff_CallingNavigator1.png" 
              alt="Calling Navigator" 
              className="w-24 h-24 mx-auto drop-shadow-2xl"
            />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Your Calling Awaits Discovery
          </h2>
          <p className="text-xl mb-8 text-gray-300">
            Stop wandering in confusion. Start walking in clarity. Take the free assessment now and discover how God uniquely designed you to serve His kingdom.
          </p>
          <Button 
            size="lg" 
            className="bg-[#d4a04c] hover:bg-[#c49043] text-gray-900 text-lg px-10 py-6 shadow-xl font-semibold"
            onClick={handleDiscoverYourCalling}
          >
            Discover Your Calling
          </Button>
          <p className="mt-6 text-sm text-gray-400">
            Takes 15 minutes • Biblically grounded • Completely free
          </p>
        </div>
      </section>
    </div>
  );
}