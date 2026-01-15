import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CALLING_DATA } from './assessment/callingData';

export default function BibleHeroCard({ hero, callingNumber }) {
  const calling = CALLING_DATA[callingNumber];
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-br from-[#1e3a5f] to-[#2a4c6f] text-white pb-4">
        <div className="flex items-start gap-4">
          <img 
            src={hero.caricature_image_url} 
            alt={hero.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
          />
          <div className="flex-1">
            <CardTitle className="text-2xl mb-2">{hero.name}</CardTitle>
            <Badge className="bg-[#5fb3d6] text-white hover:bg-[#4a9bb8]">
              {calling.label}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6 space-y-4">
        <div>
          <h4 className="font-semibold text-[#1e3a5f] mb-2">How God Used {hero.name}</h4>
          <p className="text-gray-700 leading-relaxed">{hero.how_god_used_them}</p>
        </div>

        {hero.key_traits && hero.key_traits.length > 0 && (
          <div>
            <h4 className="font-semibold text-[#1e3a5f] mb-2">Shared Traits</h4>
            <ul className="space-y-1">
              {hero.key_traits.slice(0, 3).map((trait, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-[#5fb3d6] mt-1">•</span>
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hero.verses && hero.verses.length > 0 && (
          <div>
            <h4 className="font-semibold text-[#1e3a5f] mb-2">Scripture References</h4>
            <div className="flex flex-wrap gap-2">
              {hero.verses.map((verse, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {verse}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}