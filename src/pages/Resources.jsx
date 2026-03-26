import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lock, Clock, BookOpen, Heart, ChevronRight } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Loader2 } from 'lucide-react';

function getYouTubeThumbnail(resource) {
  if (resource.thumbnail_url) return resource.thumbnail_url;
  const videoSection = resource.sections?.find(s => s.type === 'video' && s.youtube_url);
  if (videoSection) {
    const match = videoSection.youtube_url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (match) return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
  }
  return null;
}

const CATEGORY_LABELS = {
  discipleship: 'Discipleship',
  prayer: 'Prayer',
  evangelism: 'Evangelism',
  other: 'Other',
};

const CATEGORY_COLORS = {
  discipleship: 'bg-blue-100 text-blue-700',
  prayer: 'bg-purple-100 text-purple-700',
  evangelism: 'bg-green-100 text-green-700',
  other: 'bg-gray-100 text-gray-700',
};

export default function Resources() {
  const navigate = useNavigate();

  const { data: currentUser } = useQuery({
    queryKey: ['current-user-resources'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription-resources', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return null;
      const subs = await base44.entities.Subscription.filter(
        { user_id: currentUser.id, status: 'active' },
        '',
        1
      );
      return subs?.[0] || null;
    },
    enabled: !!currentUser,
  });

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources-list'],
    queryFn: () => base44.entities.Resource.filter({ is_published: true }, 'sort_order', 50),
  });

  const isPremium = !!subscription;

  const handleOpen = (resource) => {
    if (!currentUser) {
      base44.auth.redirectToLogin(createPageUrl('Resources'));
      return;
    }
    if (!isPremium) {
      navigate(createPageUrl('Support'));
      return;
    }
    navigate(`/ResourceDetail?slug=${resource.slug}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4 px-5 py-2 bg-[#1e3a5f]/10 rounded-full">
            <BookOpen className="w-4 h-4 text-[#1e3a5f]" />
            <span className="text-sm font-semibold text-[#1e3a5f] tracking-wide">PREMIUM RESOURCES</span>
          </div>
          <h1 className="text-4xl font-bold text-[#1e3a5f] mb-4">Kingdom Training Library</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Practical, Scripture-rooted resources to help you live out your calling. Full access unlocked for supporters.
          </p>
        </div>

        {/* Admin link */}
        {currentUser?.role === 'admin' && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => navigate('/AdminResourceManager')}
              className="flex items-center gap-2 text-sm text-[#1e3a5f] border border-[#1e3a5f]/30 hover:border-[#1e3a5f] px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>⚙️</span> Manage Resources
            </button>
          </div>
        )}

        {/* Access Banner */}
        {!isPremium && (
          <div className="mb-8 bg-[#1e3a5f] text-white rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Lock className="w-6 h-6 text-[#d4a04c] flex-shrink-0" />
              <div>
                <p className="font-semibold">These resources are unlocked for supporters</p>
                <p className="text-sm text-blue-200">A one-time gift of $20+ gives you permanent access to everything.</p>
              </div>
            </div>
            <Link to={createPageUrl('Support')}>
              <Button className="bg-[#d4a04c] hover:bg-[#c49043] text-gray-900 font-semibold whitespace-nowrap">
                <Heart className="w-4 h-4 mr-2" />
                Unlock Access
              </Button>
            </Link>
          </div>
        )}

        {/* Resource Grid */}
        {resources.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-40" />
            <p>Resources are being prepared. Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => (
              <Card
                key={resource.id}
                className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-200 overflow-hidden"
                onClick={() => handleOpen(resource)}
              >
                {/* Thumbnail or gradient placeholder */}
                {getYouTubeThumbnail(resource) ? (
                  <img
                    src={getYouTubeThumbnail(resource)}
                    alt={resource.title}
                    className="w-full h-40 object-cover"
                  />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-white/30" />
                  </div>
                )}

                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-[#1e3a5f] transition-colors">
                      {resource.title}
                    </h3>
                    {resource.is_coming_soon ? (
                      <Badge className="bg-amber-100 text-amber-700 flex-shrink-0 text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        Soon
                      </Badge>
                    ) : !isPremium ? (
                      <Lock className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1 group-hover:text-[#1e3a5f] transition-colors" />
                    )}
                  </div>

                  {resource.category && (
                    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${CATEGORY_COLORS[resource.category] || CATEGORY_COLORS.other}`}>
                      {CATEGORY_LABELS[resource.category] || resource.category}
                    </span>
                  )}

                  {resource.description && (
                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">{resource.description}</p>
                  )}

                  {resource.is_coming_soon && (
                    <p className="text-xs text-amber-600 mt-3 font-medium">Content coming soon — check back!</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}