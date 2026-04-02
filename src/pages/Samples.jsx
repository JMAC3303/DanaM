import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, Compass } from 'lucide-react';
import { CALLING_DATA } from '@/components/assessment/callingData';
import { createPageUrl } from '@/utils';

export const SAMPLE_PROFILES = [
  {
    id: 'mike-b',
    name: 'Mike B.',
    tagline: 'College Student',
    story: 'Mike is a 21-year-old junior studying business at a state university. He loves people, asks deep questions, and spends hours in the library — but has no idea what to do with any of it. He was raised in church but lately felt disconnected, wondering whether God even had a plan for him. He took the Calling Navigator assessment almost as a last resort. The results stopped him cold. For the first time, he had language for why he gravitates toward study and mentorship, why he gets frustrated when conversations stay shallow, and why he feels most alive when helping someone work through a problem. He no longer sees his curiosity as a quirk — he sees it as a calling.',
    top_three: [5, 9, 4],
  },
  {
    id: 'sarah-c',
    name: 'Sarah C.',
    tagline: 'Nurse & Mother of Three',
    story: 'Sarah is a 38-year-old pediatric nurse and mom of three. She has spent her entire adult life pouring into others — her patients, her kids, her church small group, her neighbors. She never complained. But last spring she hit a wall: exhausted, overlooked, and quietly resentful. A friend suggested the Calling Navigator assessment. Reading her results felt like someone finally saw her. She learned that her instinct to care for others is genuinely from God — but she also discovered the warning signs she had been living in for years. She now understands why she burns out, why she struggles to receive help, and what a sustainable, God-honoring version of her calling actually looks like.',
    top_three: [2, 9, 6],
  },
  {
    id: 'marcus-t',
    name: 'Marcus T.',
    tagline: 'Veteran & Entrepreneur',
    story: 'Marcus is a 44-year-old Army veteran who built a successful logistics company after leaving the military. He leads hard, moves fast, and wins. But success never quite felt like enough. He pushed his team, his family, and himself past the point of healthy — always chasing the next goal. His pastor challenged him to take the Calling Navigator assessment before making another major business decision. The results were uncomfortably accurate. Marcus saw clearly how his drive to "Multiply Fruit" could be used for God\'s kingdom — or for his own empire. For the first time, he started asking the right question: not "What can I achieve?" but "What is God asking me to steward?"',
    top_three: [3, 8, 1],
  },
  {
    id: 'elena-r',
    name: 'Elena R.',
    tagline: 'Worship Leader & Artist',
    story: 'Elena is a 29-year-old worship leader and visual artist at a mid-sized church. She has always felt "too much" — too emotional, too intense, too creative for the corporate world, too unconventional for most church cultures. She often battled the sense that something was wrong with her. A mentor encouraged her to take the Calling Navigator assessment. When she read her results, she cried — not from sadness, but from relief. She finally understood that her depth and sensitivity aren\'t flaws to be corrected; they\'re the specific design God uses to reveal meaning to others. She now leads worship with a new kind of confidence, knowing her uniqueness is intentional.',
    top_three: [4, 7, 2],
  },
  {
    id: 'james-w',
    name: 'James W.',
    tagline: 'Pastor & Community Leader',
    story: 'James is a 52-year-old pastor who has led a thriving community church for nearly two decades. Everyone loves James — he is the person people call in a crisis, the peacemaker in every room, the one who somehow keeps divided groups together. But James has a secret: he avoids hard conversations, defers too often, and has been quietly losing his own voice for years. His associate pastor gifted him the Calling Navigator assessment. The results confirmed what he already knew — he is wired to weave peace — but they also named the shadow side he had never confronted. James is now in a healthy mentorship relationship and is learning that real peace sometimes requires the courage to speak.',
    top_three: [9, 6, 2],
  },
];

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

export default function Samples() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4 px-5 py-2 bg-[#1e3a5f]/10 rounded-full">
            <Compass className="w-4 h-4 text-[#1e3a5f]" />
            <span className="text-sm font-semibold text-[#1e3a5f] tracking-wide">SAMPLE REPORTS</span>
          </div>
          <h1 className="text-4xl font-bold text-[#1e3a5f] mb-4">See What Your Report Could Look Like</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            These are real-world examples of how the Calling Navigator assessment has helped people from all walks of life
            discover their God-given design. Click any profile to explore their full report.
          </p>
          <div className="mt-6">
            <Link to={createPageUrl('Home')}>
              <Button className="bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white px-8">
                Take Your Own Assessment
              </Button>
            </Link>
          </div>
        </div>

        {/* Profiles */}
        <div className="space-y-6">
          {SAMPLE_PROFILES.map((profile) => {
            const primary = profile.top_three[0];
            const primaryData = CALLING_DATA[primary];
            return (
              <Card key={profile.id} className="group hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-start gap-6">

                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] flex items-center justify-center text-white font-bold text-2xl">
                        {profile.name[0]}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <h2 className="text-xl font-bold text-gray-900">{profile.name}</h2>
                        <span className="text-sm text-gray-500 font-medium">{profile.tagline}</span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CALLING_COLORS[primary]}`}>
                          #{primary} · {primaryData.label}
                        </span>
                      </div>
                      <p className="text-gray-600 leading-relaxed text-sm md:text-base line-clamp-4">{profile.story}</p>
                    </div>

                    {/* CTA */}
                    <div className="flex-shrink-0 flex items-center">
                      <Link to={`/SampleReport?id=${profile.id}`}>
                        <Button className="bg-[#1e3a5f] hover:bg-[#2a4c6f] group-hover:shadow-md whitespace-nowrap">
                          View Full Report <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center bg-[#1e3a5f] rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-3">Ready to Discover Your Own Calling?</h2>
          <p className="text-blue-200 mb-6 max-w-xl mx-auto">
            These reports are just examples. Your results will be uniquely tailored to how God has wired you.
          </p>
          <Link to={createPageUrl('Home')}>
            <Button className="bg-[#d4a04c] hover:bg-[#c49043] text-gray-900 font-semibold px-8 py-3">
              <Compass className="w-4 h-4 mr-2" />
              Take the Free Assessment
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}