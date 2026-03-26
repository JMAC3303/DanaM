import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown, Save, ArrowLeft, Eye, ChevronDown, ChevronUp, Video, FileText, Download, Type } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import ReactQuill from 'react-quill';

const QUILL_MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'link'],
    ['clean'],
  ],
};

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const EMPTY_SECTION_BY_TYPE = {
  text: { type: 'text', title: '', content: '' },
  video: { type: 'video', title: '', youtube_url: '', content: '' },
  download: { type: 'download', title: '', content: '', file_url: '', file_name: '', file_type: 'pdf' },
};

function SectionEditor({ section, index, total, onChange, onDelete, onMoveUp, onMoveDown }) {
  const [expanded, setExpanded] = useState(true);

  const update = (field, value) => onChange({ ...section, [field]: value });

  const typeIcon = section.type === 'video' ? <Video className="w-4 h-4" />
    : section.type === 'download' ? <Download className="w-4 h-4" />
    : <Type className="w-4 h-4" />;

  const typeColor = section.type === 'video' ? 'bg-red-100 text-red-700'
    : section.type === 'download' ? 'bg-green-100 text-green-700'
    : 'bg-blue-100 text-blue-700';

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${typeColor}`}>
          {typeIcon} {section.type}
        </span>
        <span className="text-sm font-medium text-gray-700 flex-1 truncate">
          {section.title || '(untitled section)'}
        </span>
        <div className="flex items-center gap-1">
          <button onClick={onMoveUp} disabled={index === 0} className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30">
            <ArrowUp className="w-4 h-4" />
          </button>
          <button onClick={onMoveDown} disabled={index === total - 1} className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30">
            <ArrowDown className="w-4 h-4" />
          </button>
          <button onClick={() => setExpanded(e => !e)} className="p-1 text-gray-400 hover:text-gray-700">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button onClick={onDelete} className="p-1 text-red-400 hover:text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      {expanded && (
        <div className="p-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Section Title</label>
            <Input value={section.title || ''} onChange={e => update('title', e.target.value)} placeholder="Section title" />
          </div>

          {section.type === 'text' && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Content (HTML)</label>
              <div className="rounded-lg border border-gray-200 overflow-hidden">
                <ReactQuill
                  theme="snow"
                  value={section.content || ''}
                  onChange={val => update('content', val)}
                  modules={QUILL_MODULES}
                  style={{ minHeight: '180px' }}
                />
              </div>
            </div>
          )}

          {section.type === 'video' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">YouTube URL</label>
                <Input
                  value={section.youtube_url || ''}
                  onChange={e => update('youtube_url', e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Description (optional)</label>
                <Textarea
                  value={section.content || ''}
                  onChange={e => update('content', e.target.value)}
                  placeholder="Brief description shown below the video"
                  className="h-20"
                />
              </div>
            </>
          )}

          {section.type === 'download' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">File URL</label>
                <Input
                  value={section.file_url || ''}
                  onChange={e => update('file_url', e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Display Name</label>
                  <Input
                    value={section.file_name || ''}
                    onChange={e => update('file_name', e.target.value)}
                    placeholder="e.g. Guide PDF"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">File Type</label>
                  <Input
                    value={section.file_type || ''}
                    onChange={e => update('file_type', e.target.value)}
                    placeholder="pdf, doc, etc."
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Description (optional)</label>
                <Textarea
                  value={section.content || ''}
                  onChange={e => update('content', e.target.value)}
                  placeholder="Instruction or description shown above the download button"
                  className="h-16"
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminResourceManager() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('id');

  const [selectedId, setSelectedId] = useState(editId || null);
  const [formData, setFormData] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['admin-resource-user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: resources = [], isLoading: resourcesLoading } = useQuery({
    queryKey: ['admin-all-resources'],
    queryFn: () => base44.entities.Resource.list('sort_order', 100),
  });

  useEffect(() => {
    if (selectedId && resources.length > 0) {
      const res = resources.find(r => r.id === selectedId);
      if (res) setFormData({ ...res, sections: res.sections || [] });
    }
  }, [selectedId, resources]);

  useEffect(() => {
    if (editId) setSelectedId(editId);
  }, [editId]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isCreating) {
        return base44.entities.Resource.create(data);
      }
      return base44.entities.Resource.update(data.id, data);
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['admin-all-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources-list'] });
      toast.success('Resource saved!');
      if (isCreating) {
        setIsCreating(false);
        setSelectedId(result.id);
      }
    },
    onError: () => toast.error('Failed to save resource.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Resource.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-all-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources-list'] });
      toast.success('Resource deleted.');
      setSelectedId(null);
      setFormData(null);
    },
  });

  const startCreate = () => {
    setIsCreating(true);
    setSelectedId(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      category: 'discipleship',
      is_coming_soon: true,
      is_published: false,
      sort_order: (resources.length + 1),
      sections: [],
    });
  };

  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'title' && isCreating ? { slug: slugify(value) } : {}),
    }));
  };

  const addSection = (type) => {
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, { ...EMPTY_SECTION_BY_TYPE[type], id: newId() }],
    }));
  };

  const updateSection = (idx, updated) => {
    setFormData(prev => {
      const sections = [...prev.sections];
      sections[idx] = updated;
      return { ...prev, sections };
    });
  };

  const deleteSection = (idx) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  const moveSection = (idx, dir) => {
    setFormData(prev => {
      const sections = [...prev.sections];
      const target = idx + dir;
      if (target < 0 || target >= sections.length) return prev;
      [sections[idx], sections[target]] = [sections[target], sections[idx]];
      return { ...prev, sections };
    });
  };

  if (userLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
    </div>
  );

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Admin access required.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(createPageUrl('Resources'))} className="text-gray-500 hover:text-gray-800 flex items-center gap-1 text-sm">
              <ArrowLeft className="w-4 h-4" /> Resources
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Resource Manager</h1>
          </div>
          <Button onClick={startCreate} className="bg-[#1e3a5f] hover:bg-[#2a4c6f]">
            <Plus className="w-4 h-4 mr-2" /> New Resource
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Resource List */}
          <div className="lg:col-span-1 space-y-2">
            {resourcesLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
            ) : resources.map(r => (
              <div
                key={r.id}
                onClick={() => { setIsCreating(false); setSelectedId(r.id); }}
                className={`cursor-pointer rounded-xl border p-4 transition-all ${
                  selectedId === r.id
                    ? 'border-[#1e3a5f] bg-[#1e3a5f]/5 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{r.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{r.slug}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {r.is_published ? (
                      <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Live</span>
                    ) : (
                      <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Draft</span>
                    )}
                    {r.is_coming_soon && (
                      <span className="text-xs bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded">Soon</span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">{(r.sections || []).length} sections</p>
              </div>
            ))}
          </div>

          {/* Right: Editor */}
          <div className="lg:col-span-2">
            {!formData ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
                <p>Select a resource to edit, or create a new one.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">{isCreating ? 'New Resource' : 'Edit Resource'}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Title *</label>
                        <Input value={formData.title} onChange={e => updateField('title', e.target.value)} placeholder="Resource title" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Slug *</label>
                        <Input value={formData.slug} onChange={e => updateField('slug', e.target.value)} placeholder="url-friendly-slug" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                      <Textarea value={formData.description || ''} onChange={e => updateField('description', e.target.value)} placeholder="Short description shown on resource cards" className="h-20" />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                        <Select value={formData.category || 'other'} onValueChange={v => updateField('category', v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="discipleship">Discipleship</SelectItem>
                            <SelectItem value="prayer">Prayer</SelectItem>
                            <SelectItem value="evangelism">Evangelism</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Sort Order</label>
                        <Input type="number" value={formData.sort_order || ''} onChange={e => updateField('sort_order', parseInt(e.target.value) || 0)} />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Thumbnail URL</label>
                        <Input value={formData.thumbnail_url || ''} onChange={e => updateField('thumbnail_url', e.target.value)} placeholder="Optional image URL" />
                      </div>
                    </div>

                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!formData.is_published}
                          onChange={e => updateField('is_published', e.target.checked)}
                          className="w-4 h-4 rounded"
                        />
                        <span className="text-sm text-gray-700">Published (visible to users)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!formData.is_coming_soon}
                          onChange={e => updateField('is_coming_soon', e.target.checked)}
                          className="w-4 h-4 rounded"
                        />
                        <span className="text-sm text-gray-700">Coming Soon</span>
                      </label>
                    </div>
                  </CardContent>
                </Card>

                {/* Sections */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Content Sections ({formData.sections.length})</CardTitle>
                      <div className="flex gap-2 flex-wrap">
                        {['text', 'video', 'download'].map(type => (
                          <Button key={type} size="sm" variant="outline" onClick={() => addSection(type)} className="text-xs">
                            <Plus className="w-3 h-3 mr-1" />
                            {type}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {formData.sections.length === 0 && (
                      <p className="text-gray-400 text-sm text-center py-6">No sections yet. Add one above.</p>
                    )}
                    {formData.sections.map((section, idx) => (
                      <SectionEditor
                        key={section.id || idx}
                        section={section}
                        index={idx}
                        total={formData.sections.length}
                        onChange={updated => updateSection(idx, updated)}
                        onDelete={() => deleteSection(idx)}
                        onMoveUp={() => moveSection(idx, -1)}
                        onMoveDown={() => moveSection(idx, 1)}
                      />
                    ))}
                  </CardContent>
                </Card>

                {/* Actions */}
                <div className="flex items-center justify-between flex-wrap gap-3 pb-8">
                  <div className="flex gap-3">
                    <Button
                      onClick={() => saveMutation.mutate(formData)}
                      disabled={saveMutation.isPending || !formData.title || !formData.slug}
                      className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
                    >
                      {saveMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                      Save Resource
                    </Button>
                    {formData.slug && formData.is_published && (
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/ResourceDetail?slug=${formData.slug}`)}
                      >
                        <Eye className="w-4 h-4 mr-2" /> Preview
                      </Button>
                    )}
                  </div>
                  {!isCreating && (
                    <Button
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => {
                        if (window.confirm('Delete this resource? This cannot be undone.')) {
                          deleteMutation.mutate(formData.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}