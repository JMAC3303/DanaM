import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Home, FileText, LogOut, LogIn, Settings, Shield, Heart, BookOpen } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Footer from '@/components/Footer';

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [isClientReady, setIsClientReady] = useState(false);

  useEffect(() => {
    setIsClientReady(true);
  }, []);
  
  const { data: hasCompletedAssessment } = useQuery({
    queryKey: ['has-completed-assessment'],
    queryFn: async () => {
      try {
        const assessments = await base44.entities.Assessment.filter(
          { status: 'completed' }, 
          '-completed_at', 
          1
        );
        return assessments && assessments.length > 0;
      } catch (error) {
        return false;
      }
    },
    enabled: isClientReady
  });

  const { data: currentUser } = useQuery({
    queryKey: ['current-user-nav'],
    queryFn: async () => {
      try {
        return await base44.auth.me();
      } catch (error) {
        return null;
      }
    },
    enabled: isClientReady
  });

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-[#1e3a5f] border-b border-[#2a4c6f] shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to={createPageUrl('Home')} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6952bd59ea3e693c2dd871b9/8722a0fff_CallingNavigator1.png" 
                alt="Calling Navigator" 
                className="w-20 h-20"
              />
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-tight text-white">Calling Navigator</span>
                <span className="text-xs text-[#5fb3d6]">Calling Discovery</span>
              </div>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link 
                to={createPageUrl('Home')} 
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white hover:bg-[#2a4c6f] transition-colors"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </Link>

              <Link
                to={createPageUrl('Resources')}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white hover:bg-[#2a4c6f] transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Resources</span>
              </Link>

              <Link
                to={createPageUrl('Support')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors text-sm font-semibold"
              >
                <Heart className="w-4 h-4" />
                <span className="hidden sm:inline">Donate</span>
              </Link>

              {hasCompletedAssessment && (
                  <Link 
                    to={createPageUrl('Dashboard')} 
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-white hover:bg-[#2a4c6f] transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Link>
                )}



                {currentUser ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-white hover:bg-[#2a4c6f]">
                        <Avatar className="w-8 h-8 bg-[#5fb3d6]">
                          <AvatarFallback className="text-[#1e3a5f] font-bold">
                            {currentUser.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {hasCompletedAssessment && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link to={createPageUrl('Dashboard')} className="cursor-pointer">
                              <FileText className="w-4 h-4 mr-2" />
                              Dashboard
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      {currentUser?.role === 'admin' && (
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl('AdminDashboard')} className="cursor-pointer">
                            <Shield className="w-4 h-4 mr-2" />
                            Admin Dashboard
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl('AccountSettings')} className="cursor-pointer">
                          <Settings className="w-4 h-4 mr-2" />
                          Settings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => base44.auth.logout()} className="text-red-600 cursor-pointer">
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => base44.auth.redirectToLogin()}
                    className="flex items-center gap-2 text-white hover:bg-[#2a4c6f] hover:text-white"
                  >
                    <LogIn className="w-4 h-4" />
                    <span className="hidden sm:inline">Login</span>
                  </Button>
                )}
              </div>
          </div>
        </div>
      </nav>
      
      <div className="flex-grow">
        {children}
      </div>

      <Footer />
    </div>
  );
}