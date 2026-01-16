import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Edit, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminContent() {
  const queryClient = useQueryClient();

  const { data: bibleHeroes, isLoading } = useQuery({
    queryKey: ['admin-bible-heroes'],
    queryFn: () => base44.entities.BibleHero.list()
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Bible Heroes</CardTitle>
            <p className="text-sm text-gray-600">{bibleHeroes?.length || 0} heroes</p>
          </div>
        </CardHeader>
        <CardContent>
          {!bibleHeroes || bibleHeroes.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No Bible heroes yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bibleHeroes.map((hero) => (
                <div key={hero.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-lg">{hero.name}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="default">Primary: {hero.primary_calling_number}</Badge>
                        {hero.supporting_calling_numbers?.length > 0 && (
                          <Badge variant="outline">
                            +{hero.supporting_calling_numbers.length} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{hero.how_god_used_them}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assessment Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Assessment questions are defined in the codebase (72 questions across 9 callings).
          </p>
          <Button variant="outline" disabled>
            <BookOpen className="w-4 h-4 mr-2" />
            View Questions
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}