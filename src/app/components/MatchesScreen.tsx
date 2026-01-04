import { useState, useEffect } from 'react';
import { User } from '../types';
import { Heart, MapPin } from 'lucide-react';
import { api } from '../lib/api';

interface MatchesScreenProps {
  refreshTrigger?: number;
}

export function MatchesScreen({ refreshTrigger }: MatchesScreenProps) {
  const [matches, setMatches] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, [refreshTrigger]);

  const loadMatches = async () => {
    try {
      setLoading(true);
      console.log('Loading matches...');
      const response = await api.getMatches();
      console.log('Matches loaded:', response);
      setMatches(response.matches || []);
    } catch (error) {
      console.error('Failed to load matches:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-12 h-12 text-orange-600 animate-pulse mx-auto mb-2" />
          <p className="text-gray-600">Loading your matches...</p>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-pink-100 rounded-full flex items-center justify-center mb-4">
          <Heart className="w-10 h-10 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No matches yet</h2>
        <p className="text-gray-600">
          Keep swiping to find your perfect sports buddy!
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 z-10">
        <h1 className="text-2xl font-bold">Your Matches</h1>
        <p className="text-sm text-gray-600">{matches.length} sports buddies</p>
      </div>

      {/* Matches Grid */}
      <div className="p-4 grid grid-cols-2 gap-4">
        {matches.map((user) => (
          <div
            key={user.id}
            className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="relative aspect-[3/4]">
              <img
                src={user.imageUrl}
                alt={user.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              {/* Distance Badge */}
              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-orange-600" />
                <span className="text-xs font-semibold">{user.distance?.toFixed(1)} km</span>
              </div>

              {/* Name and Info */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <h3 className="text-white font-bold mb-1">
                  {user.name}, {user.age}
                </h3>
                <div className="flex flex-wrap gap-1">
                  {user.sports.slice(0, 2).map((sport) => (
                    <span
                      key={sport}
                      className="bg-white/20 backdrop-blur-sm text-white px-2 py-0.5 rounded-full text-xs"
                    >
                      {sport}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}