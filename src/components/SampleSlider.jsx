import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CALLING_DATA } from '@/components/assessment/callingData';

const PROFILES = [
  {
    id: 'mike-b',
    name: 'Mike B.',
    tagline: 'College Student',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
    top_three: [5, 9, 4],
    quote: 'For the first time I had language for why I gravitate toward study and mentorship, and why I feel most alive helping someone work through a problem.',
  },
  {
    id: 'sarah-c',
    name: 'Sarah C.',
    tagline: 'Nurse & Mother of Three',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
    top_three: [2, 9, 6],
    quote: 'Reading my results felt like someone finally saw me. I now understand why I burn out and what a sustainable, God-honoring version of my calling looks like.',
  },
  {
    id: 'marcus-t',
    name: 'Marcus T.',
    tagline: 'Veteran & Entrepreneur',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
    top_three: [3, 8, 1],
    quote: 'For the first time I started asking the right question — not "What can I achieve?" but "What is God asking me to steward?"',
  },
  {
    id: 'elena-r',
    name: 'Elena R.',
    tagline: 'Worship Leader & Artist',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face',
    top_three: [4, 7, 2],
    quote: 'I finally understood that my depth and sensitivity aren\'t flaws — they\'re the specific design God uses to reveal meaning to others.',
  },
  {
    id: 'james-w',
    name: 'James W.',
    tagline: 'Pastor & Community Leader',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face',
    top_three: [9, 6, 2],
    quote: 'The results confirmed what I knew — but they also named the shadow side I\'d never confronted. I\'m now learning that real peace sometimes requires courage to speak.',
  },
];

const CALLING_COLORS = {
  1: 'bg-rose-100 text-rose-700 border-rose-200',
  2: 'bg-teal-100 text-teal-700 border-teal-200',
  3: 'bg-amber-100 text-amber-700 border-amber-200',
  4: 'bg-purple-100 text-purple-700 border-purple-200',
  5: 'bg-blue-100 text-blue-700 border-blue-200',
  6: 'bg-slate-100 text-slate-700 border-slate-200',
  7: 'bg-orange-100 text-orange-700 border-orange-200',
  8: 'bg-red-100 text-red-700 border-red-200',
  9: 'bg-green-100 text-green-700 border-green-200',
};

export default function SampleSlider() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent(c => (c - 1 + PROFILES.length) % PROFILES.length);
  const next = () => setCurrent(c => (c + 1) % PROFILES.length);

  const profile = PROFILES[current];
  const primaryData = CALLING_DATA[profile.top_three[0]];
  const secondaryData = CALLING_DATA[profile.top_three[1]];
  const tertiaryData = CALLING_DATA[profile.top_three[2]];

  return (
    <section className="py-16 px-4 bg-white/80">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-24 h-px bg-gradient-to-r from-transparent to-[#d4a04c]" />
            <div className="w-2 h-2 rounded-full bg-[#d4a04c]" />
            <div className="w-24 h-px bg-gradient-to-l from-transparent to-[#d4a04c]" />
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-3">See Real Sample Reports</h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Explore how real people from all walks of life discovered their God-given calling.
          </p>
        </div>

        {/* Slider Card */}
        <div className="relative">
          <div className="bg-gradient-to-br from-[#1e3a5f] to-[#152c4a] rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex flex-col md:flex-row">

              {/* Left — Avatar & Identity */}
              <div className="md:w-72 flex-shrink-0 flex flex-col items-center justify-center p-8 bg-white/5">
                <div className="w-28 h-28 rounded-full ring-4 ring-[#d4a04c] overflow-hidden mb-4 shadow-xl">
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-white font-bold text-xl">{profile.name}</h3>
                <p className="text-blue-300 text-sm mb-4">{profile.tagline}</p>

                {/* Calling badges */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {profile.top_three.map((num, i) => (
                    <span
                      key={num}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${CALLING_COLORS[num]} ${i === 0 ? 'text-sm px-3 py-1.5' : 'opacity-80'}`}
                    >
                      #{num} · {CALLING_DATA[num].label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right — Quote & CTA */}
              <div className="flex-1 p-8 flex flex-col justify-between">
                <div>
                  <p className="text-blue-200 text-sm font-semibold uppercase tracking-wider mb-3">Their Story</p>
                  <blockquote className="text-white text-lg leading-relaxed italic mb-6">
                    "{profile.quote}"
                  </blockquote>

                  <div className="grid grid-cols-3 gap-3">
                    {profile.top_three.map((num) => (
                      <div key={num} className="bg-white/10 rounded-lg p-3 text-center">
                        <p className="text-[#d4a04c] font-bold text-lg">#{num}</p>
                        <p className="text-blue-200 text-xs">{CALLING_DATA[num].shortDescription.split(',')[0]}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
                  <Link to={`/SampleReport?id=${profile.id}`}>
                    <Button className="bg-[#d4a04c] hover:bg-[#c49043] text-gray-900 font-semibold">
                      View Full Report <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                  <Link to="/Samples" className="text-blue-300 hover:text-white text-sm underline underline-offset-2 transition-colors">
                    See all 5 sample reports →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Nav Arrows */}
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors border border-gray-200"
          >
            <ChevronLeft className="w-5 h-5 text-[#1e3a5f]" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors border border-gray-200"
          >
            <ChevronRight className="w-5 h-5 text-[#1e3a5f]" />
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-5">
          {PROFILES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === current ? 'bg-[#1e3a5f] w-6' : 'bg-gray-300 hover:bg-gray-400'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}