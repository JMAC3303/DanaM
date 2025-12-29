import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createPageUrl } from '@/utils';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 relative overflow-hidden">
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cross-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 0 L20 40 M0 20 L40 20" stroke="#2A5A8A" strokeWidth="0.5" fill="none"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cross-pattern)" />
        </svg>
      </div>

      <div className="relative max-w-4xl mx-auto px-6 py-16">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <Compass className="w-20 h-20 text-amber-500" strokeWidth={1.5} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 text-navy-800">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            Discover Your Divine Design
          </h1>
          
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Take the Calling Compass to see how God uniquely shaped you for His purpose.
          </p>
        </div>

        {/* Assessment Card */}
        <Card className="max-w-2xl mx-auto shadow-xl border-2 hover:shadow-2xl transition-all duration-300 bg-white/95 backdrop-blur">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl">
                <Compass className="w-16 h-16 text-amber-600" strokeWidth={1.5} />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-800 mb-2">
              Calling Compass
            </CardTitle>
            <CardDescription className="text-lg text-gray-600">
              A 10-15 minute assessment to reveal your top 3 God-given callings (Numbers 1-9).
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-sky-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-gray-700 leading-relaxed">
                  Discover how God designed you to reflect His character and serve His kingdom through your unique calling.
                </div>
              </div>
            </div>

            <Link to={createPageUrl('Assessment')}>
              <Button 
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Begin Assessment
              </Button>
            </Link>

            <div className="text-center pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 italic leading-relaxed">
                This tool is for discipleship and reflection. Your identity is in Christ, not a number.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12 space-y-2">
          <p className="text-sm text-gray-500">
            Created for discipleship, not self-discovery.
          </p>
          <p className="text-xs text-gray-400">
            © 2024 Divine Design Assessment
          </p>
        </div>
      </div>
    </div>
  );
}