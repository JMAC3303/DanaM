import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, ArrowLeft, Clock, Download, FileText, Loader2, Heart, Play, ChevronUp, Lightbulb, Settings } from 'lucide-react';
import { createPageUrl } from '@/utils';

function getYouTubeId(url) {
  const match = url?.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] || null;
}

const CATEGORY_COLORS = {
  discipleship: 'bg-blue-100 text-blue-700',
  prayer: 'bg-purple-100 text-purple-700',
  evangelism: 'bg-green-100 text-green-700',
  other: 'bg-gray-100 text-gray-700',
};

function VideoSection({ section, isFirstVideo, totalVideos }) {
  const [expanded, setExpanded] = useState(false);
  const videoId = getYouTubeId(section.youtube_url);
  const thumbUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;

  return (
    <div className="space-y-3">
      {isFirstVideo && totalVideos > 1 && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <Lightbulb className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-amber-800">Multiple Perspectives on This Topic</p>
            <p className="text-sm text-amber-700 mt-0.5">
              We've included {totalVideos} teachings. Watch the one that resonates most with how you learn — or work through them all for a richer understanding.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group">
        {/* Thumbnail / Embed */}
        {!expanded && thumbUrl && (
          <div
            className="relative cursor-pointer"
            onClick={() => setExpanded(true)}
          >
            <img
              src={thumbUrl}
              alt={section.title || 'Video'}
              className="w-full object-cover"
              style={{ maxHeight: '340px' }}
            />
            <div className="absolute inset-0 bg-black/40 hover:bg-black/30 transition-colors flex items-center justify-center">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
                <Play className="w-7 h-7 text-white ml-1" fill="white" />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
              {section.title && (
                <p className="text-white font-semibold text-lg drop-shadow">{section.title}</p>
              )}
            </div>
          </div>
        )}

        {expanded && videoId && (
          <div className="aspect-video bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
              title={section.title || 'Video'}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <div className="p-5">
          {!expanded && section.title && (
            <h3 className="font-bold text-gray-900 text-lg mb-1">{section.title}</h3>
          )}
          {section.content && <p className="text-gray-500 text-sm leading-relaxed">{section.content}</p>}

          <div className="flex items-center gap-4 mt-3">
            {!expanded ? (
              <button
                onClick={() => setExpanded(true)}
                className="flex items-center gap-2 text-[#1e3a5f] font-semibold text-sm hover:underline"
              >
                <Play className="w-4 h-4 text-red-500" /> Watch this teaching
              </button>
            ) : (
              <button
                onClick={() => setExpanded(false)}
                className="flex items-center gap-2 text-gray-400 text-sm hover:text-gray-600"
              >
                <ChevronUp className="w-4 h-4" /> Close video
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TextSection({ section }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
      {section.title && (
        <h2 className="text-2xl font-bold text-[#1e3a5f] mb-5 pb-3 border-b border-gray-100">{section.title}</h2>
      )}
      <div
        className="prose prose-gray max-w-none text-gray-700 leading-relaxed prose-headings:text-[#1e3a5f] prose-headings:font-bold prose-li:my-1 prose-blockquote:border-l-[#d4a04c] prose-blockquote:bg-amber-50 prose-blockquote:rounded-r-lg prose-blockquote:py-2 prose-blockquote:not-italic"
        dangerouslySetInnerHTML={{ __html: section.content }}
      />
    </div>
  );
}

function DownloadSection({ section }) {
  return (
    <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a4c6f] rounded-2xl p-6 text-white">
      {section.title && <h3 className="font-bold text-lg mb-1">{section.title}</h3>}
      {section.content && <p className="text-blue-200 text-sm mb-4">{section.content}</p>}
      <a
        href={section.file_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 bg-white text-[#1e3a5f] hover:bg-blue-50 px-5 py-3 rounded-xl transition-colors font-semibold"
      >
        {section.file_type === 'pdf' ? <FileText className="w-5 h-5" /> : <Download className="w-5 h-5" />}
        {section.file_name || 'Download File'}
        {section.file_type && (
          <span className="text-xs uppercase bg-[#1e3a5f]/10 text-[#1e3a5f] px-2 py-0.5 rounded font-bold">
            {section.file_type}
          </span>
        )}
      </a>
    </div>
  );
}

export default function ResourceDetail() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['current-user-resource-detail'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription-resource-detail', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return null;
      const subs = await base44.entities.Subscription.filter(
        { user_id: currentUser.id, status: 'active' }, '', 1
      );
      return subs?.[0] || null;
    },
    enabled: !!currentUser,
  });

  const { data: resources = [], isLoading: resourceLoading } = useQuery({
    queryKey: ['resource-detail', slug],
    queryFn: () => base44.entities.Resource.filter({ slug, is_published: true }, '', 1),
    enabled: !!slug,
  });

  const resource = resources[0];
  const isPremium = !!subscription;
  const isAdmin = currentUser?.role === 'admin';
  const isLoading = userLoading || resourceLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
        <p>Resource not found.</p>
        <Button variant="outline" onClick={() => navigate(createPageUrl('Resources'))}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Resources
        </Button>
      </div>
    );
  }

  const sections = resource.sections || [];
  const totalVideos = sections.filter(s => s.type === 'video').length;
  let firstVideoRendered = false;

  const canView = isPremium || isAdmin;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50">

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#1e3a5f] to-[#152c4a] text-white py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => navigate(createPageUrl('Resources'))}
            className="flex items-center gap-2 text-blue-300 hover:text-white mb-6 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Resources
          </button>

          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {resource.category && (
              <Badge className={`${CATEGORY_COLORS[resource.category]} border-0`}>
                {resource.category}
              </Badge>
            )}
            {resource.is_coming_soon && (
              <Badge className="bg-amber-400/20 text-amber-300 border-amber-400/30">
                <Clock className="w-3 h-3 mr-1" /> Coming Soon
              </Badge>
            )}
            {isAdmin && (
              <button
                onClick={() => navigate(`/AdminResourceManager?id=${resource.id}`)}
                className="flex items-center gap-1 text-xs text-blue-300 hover:text-white border border-blue-400/30 hover:border-blue-300 px-2 py-1 rounded transition-colors"
              >
                <Settings className="w-3 h-3" /> Edit Resource
              </button>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">{resource.title}</h1>
          {resource.description && (
            <p className="text-blue-200 text-lg leading-relaxed max-w-2xl">{resource.description}</p>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">

        {/* Coming Soon */}
        {resource.is_coming_soon && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
            <Clock className="w-12 h-12 text-amber-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Content Coming Soon</h2>
            <p className="text-gray-600">We're building this resource out. Check back soon!</p>
          </div>
        )}

        {/* Locked */}
        {!canView && !resource.is_coming_soon && (
          <div className="bg-[#1e3a5f] text-white rounded-2xl p-8 text-center">
            <Lock className="w-12 h-12 text-[#d4a04c] mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">This Resource is Locked</h2>
            <p className="text-blue-200 mb-6">
              A one-time contribution of $20+ unlocks permanent access to all resources — forever.
            </p>
            <Link to={createPageUrl('Support')}>
              <Button className="bg-[#d4a04c] hover:bg-[#c49043] text-gray-900 font-semibold px-8 py-3">
                <Heart className="w-4 h-4 mr-2" />
                Unlock Full Access
              </Button>
            </Link>
          </div>
        )}

        {/* Content */}
        {canView && !resource.is_coming_soon && (
          <>
            {sections.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400">
                <p>Content for this resource will appear here soon.</p>
              </div>
            ) : (
              sections.map((section, idx) => {
                if (section.type === 'video') {
                  const isFirst = !firstVideoRendered;
                  if (isFirst) firstVideoRendered = true;
                  return (
                    <VideoSection
                      key={section.id || idx}
                      section={section}
                      isFirstVideo={isFirst}
                      totalVideos={totalVideos}
                    />
                  );
                }
                if (section.type === 'text') return <TextSection key={section.id || idx} section={section} />;
                if (section.type === 'download') return <DownloadSection key={section.id || idx} section={section} />;
                return null;
              })
            )}
          </>
        )}

      </div>
    </div>
  );
}