import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Home, FileText } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  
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

  return (
    <div className="min-h-screen">
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-gray-800 hover:text-blue-600 transition-colors">
              <Compass className="w-6 h-6 text-amber-500" />
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-tight">Calling Navigator</span>
                <span className="text-xs text-gray-500">Divine Design Assessment</span>
              </div>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link 
                to={createPageUrl('Home')} 
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </Link>
              
              {hasCompletedAssessment && (
                <Link 
                  to={createPageUrl('MyResults')} 
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">My Results</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      {children}
    </div>
  );
}