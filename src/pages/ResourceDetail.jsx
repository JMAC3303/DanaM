import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, ArrowLeft, Clock, Download, PlayCircle, FileText, Loader2, Heart } from 'lucide-react';
import { createPageUrl } from '@/utils';

function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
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
        { user_id: currentUser.id, status: 'active' },
        '',
        1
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        {/* Back */}
        <button
          onClick={() => navigate(createPageUrl('Resources'))}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Resources
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            {resource.category && (
              <Badge className="bg-blue-100 text-blue-700">{resource.category}</Badge>
            )}
            {resource.is_coming_soon && (
              <Badge className="bg-amber-100 text-amber-700">
                <Clock className="w-3 h-3 mr-1" /> Coming Soon
              </Badge>
            )}
          </div>
          <h1 className="text-4xl font-bold text-[#1e3a5f] mb-3">{resource.title}</h1>
          {resource.description && (
            <p className="text-gray-600 text-lg leading-relaxed">{resource.description}</p>
          )}
        </div>

        {/* Coming Soon State */}
        {resource.is_coming_soon && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center mb-8">
            <Clock className="w-12 h-12 text-amber-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Content Coming Soon</h2>
            <p className="text-gray-600">
              We're building out this resource. Check back soon — it will be available here once ready.
            </p>
          </div>
        )}

        {/* Locked State */}
        {!isPremium && !resource.is_coming_soon && (
          <div className="bg-[#1e3a5f] text-white rounded-2xl p-8 text-center mb-8">
            <Lock className="w-12 h-12 text-[#d4a04c] mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">This Resource is Locked</h2>
            <p className="text-blue-200 mb-6">
              A one-time contribution of $20+ unlocks permanent access to all resources.
            </p>
            <Link to={createPageUrl('Support')}>
              <Button className="bg-[#d4a04c] hover:bg-[#c49043] text-gray-900 font-semibold px-8 py-3">
                <Heart className="w-4 h-4 mr-2" />
                Unlock Full Access
              </Button>
            </Link>
          </div>
        )}

        {/* Content Sections — only shown to premium and non-coming-soon */}
        {isPremium && !resource.is_coming_soon && resource.sections?.length > 0 && (
          <div className="space-y-8">
            {resource.sections.map((section, idx) => (
              <div key={section.id || idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                {section.title && (
                  <div className="px-6 pt-6 pb-2">
                    <h2 className="text-xl font-bold text-[#1e3a5f]">{section.title}</h2>
                  </div>
                )}

                {/* Text Section */}
                {section.type === 'text' && section.content && (
                  <div
                    className="px-6 pb-6 pt-2 prose prose-gray max-w-none text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: section.content }}
                  />
                )}

                {/* Video Section */}
                {section.type === 'video' && section.youtube_url && (
                  <div className="px-6 pb-6 pt-2">
                    {section.content && (
                      <p className="text-gray-600 mb-4 leading-relaxed">{section.content}</p>
                    )}
                    <div className="aspect-video rounded-xl overflow-hidden bg-black">
                      <iframe
                        src={getYouTubeEmbedUrl(section.youtube_url)}
                        title={section.title || 'Video'}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}

                {/* Download Section */}
                {section.type === 'download' && section.file_url && (
                  <div className="px-6 pb-6 pt-2">
                    {section.content && (
                      <p className="text-gray-600 mb-4 leading-relaxed">{section.content}</p>
                    )}
                    <a
                      href={section.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 bg-[#1e3a5f] hover:bg-[#2a4c6f] text-white px-5 py-3 rounded-xl transition-colors font-medium"
                    >
                      {section.file_type === 'pdf' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <Download className="w-5 h-5" />
                      )}
                      {section.file_name || 'Download File'}
                      {section.file_type && (
                        <span className="text-xs uppercase bg-white/20 px-2 py-0.5 rounded">
                          {section.file_type}
                        </span>
                      )}
                    </a>
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

        {/* Empty content state (premium, not coming soon, no sections yet) */}
        {isPremium && !resource.is_coming_soon && (!resource.sections || resource.sections.length === 0) && (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400">
            <BookOpenIcon className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>Content for this resource will appear here soon.</p>
          </div>
        )}

      </div>
    </div>
  );
}

// local alias to avoid import confusion
function BookOpenIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}