import { useState, useEffect } from 'react';
import { SwipeCard } from './SwipeCard';
import { MatchModal } from './MatchModal';
import { User } from '../types';
import { Flame } from 'lucide-react';
import { api } from '../lib/api';

interface DiscoverScreenProps {
  onMatchesUpdate: () => void;
}

export function DiscoverScreen({ onMatchesUpdate }: DiscoverScreenProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedUser, setMatchedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      console.log('Loading discovery users...');
      const response = await api.getDiscoveryUsers();
      console.log('Discovery users loaded:', response);
      setUsers(response.users || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load users:', error);
      setError('Failed to load users. Please try again.');
      setLoading(false);
    }
  };

  const handleSwipeLeft = async () => {
    const currentUser = users[currentIndex];
    try {
      await api.swipe(currentUser.id, 'pass');
    } catch (error) {
      console.error('Failed to record pass:', error);
    }
    setCurrentIndex((prev) => prev + 1);
  };

  const handleSwipeRight = async () => {
    const currentUser = users[currentIndex];
    try {
      const result = await api.swipe(currentUser.id, 'like');
      
      if (result.isMatch) {
        setMatchedUser(currentUser);
        setShowMatch(true);
        onMatchesUpdate();
      }
    } catch (error) {
      console.error('Failed to record like:', error);
    }
    
    setCurrentIndex((prev) => prev + 1);
  };

  const handleCloseMatch = () => {
    setShowMatch(false);
    setMatchedUser(null);
  };

  const handleSendMessage = () => {
    setShowMatch(false);
    setMatchedUser(null);
    // In real app, navigate to messages
    alert('Message feature coming soon!');
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Flame className="w-12 h-12 text-orange-600 animate-pulse mx-auto mb-2" />
          <p className="text-gray-600">Finding sports buddies nearby...</p>
        </div>
      </div>
    );
  }

  if (currentIndex >= users.length) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Flame className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No more sports buddies nearby</h2>
        <p className="text-gray-600 mb-4">
          Check back later or adjust your distance preferences
        </p>
        <button
          onClick={loadUsers}
          className="text-orange-600 font-semibold"
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="relative h-full pb-24">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 p-4">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-8 h-8 text-orange-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
                SportsBuddy
              </h1>
            </div>
          </div>
        </div>

        {/* Card Stack */}
        <div className="absolute top-20 left-4 right-4 bottom-24">
          <div className="relative h-full max-w-md mx-auto">
            {/* Show next 3 cards in stack */}
            {users.slice(currentIndex, currentIndex + 3).map((user, index) => (
              <SwipeCard
                key={user.id}
                user={user}
                onSwipeLeft={handleSwipeLeft}
                onSwipeRight={handleSwipeRight}
                style={{
                  zIndex: 3 - index,
                  scale: 1 - index * 0.05,
                  y: index * 10,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Match Modal */}
      {showMatch && matchedUser && (
        <MatchModal
          user={matchedUser}
          onClose={handleCloseMatch}
          onSendMessage={handleSendMessage}
        />
      )}
    </>
  );
}