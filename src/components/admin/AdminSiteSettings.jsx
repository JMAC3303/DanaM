import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Save, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSiteSettings() {
  const queryClient = useQueryClient();
  const [tagId, setTagId] = useState('');
  const [saved, setSaved] = useState(false);

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['site-settings'],
    queryFn: () => base44.entities.SiteSettings.filter({ key: 'google_tag_id' }, '', 1),
  });

  useEffect(() => {
    if (settings.length > 0) {
      setTagId(settings[0].value || '');
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const existing = settings[0];
      if (existing) {
        return base44.entities.SiteSettings.update(existing.id, { value: tagId });
      } else {
        return base44.entities.SiteSettings.create({
          key: 'google_tag_id',
          label: 'Google Analytics Tag ID',
          value: tagId,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      toast.success('Google Tag ID saved! The tag in index.html is the base tag — this allows dynamic overrides in future.');
    },
    onError: () => toast.error('Failed to save setting.'),
  });

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Google Analytics / Tag Manager
          </CardTitle>
          <CardDescription>
            Your Google tag is embedded in <code className="bg-gray-100 px-1 rounded text-xs">index.html</code>. 
            Update the Measurement ID here to keep a record — and to use in dynamic tag injection if needed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Google Tag Measurement ID</label>
            <p className="text-xs text-gray-500 mb-2">Format: <code className="bg-gray-100 px-1 rounded">G-XXXXXXXXXX</code></p>
            <Input
              value={tagId}
              onChange={e => setTagId(e.target.value)}
              placeholder="G-26ST04LXWP"
              className="font-mono"
            />
          </div>

          <div className="bg-blue-50 rounded-lg p-4 text-sm text-gray-600 space-y-1">
            <p className="font-semibold text-blue-800">How it works:</p>
            <p>The Google tag is hardcoded in <code className="bg-white px-1 rounded border">index.html</code> for reliable page-load tracking. When you update the ID here, it updates the stored record. To change the active tag ID, update <code className="bg-white px-1 rounded border">index.html</code> directly with the new ID.</p>
          </div>

          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || !tagId.trim()}
            className="bg-[#1e3a5f] hover:bg-[#2a4c6f]"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : saved ? (
              <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {saved ? 'Saved!' : 'Save Tag ID'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-5">
          <p className="text-sm text-amber-800 font-semibold mb-1">⚡ To change the active tracking ID:</p>
          <ol className="text-sm text-amber-700 list-decimal list-inside space-y-1">
            <li>Update the ID above and save it for your records.</li>
            <li>Go to your app's code editor → <code className="bg-white px-1 rounded border text-xs">index.html</code></li>
            <li>Replace both instances of the old ID (<code className="bg-white px-1 rounded border text-xs">G-XXXXXXXXXX</code>) with your new one.</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}