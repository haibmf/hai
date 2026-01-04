import { Award, Trophy, Star, Users, Camera, MessageCircle, Calendar, Gift } from 'lucide-react';
import { Button } from './ui/button';

interface BuddyPointsInfoProps {
  currentPoints: number;
  onClose: () => void;
}

export function BuddyPointsInfo({ currentPoints, onClose }: BuddyPointsInfoProps) {
  const ways = [
    {
      icon: Camera,
      title: 'Complete your profile',
      points: 50,
      description: 'Add a profile picture',
    },
    {
      icon: Users,
      title: 'Get your first match',
      points: 20,
      description: 'Match with a sports buddy',
    },
    {
      icon: MessageCircle,
      title: 'Start conversations',
      points: 10,
      description: 'Send your first message',
    },
    {
      icon: Calendar,
      title: 'Schedule a meetup',
      points: 30,
      description: 'Plan an activity with your match',
    },
    {
      icon: Star,
      title: 'Daily login bonus',
      points: 5,
      description: 'Open the app every day',
    },
  ];

  const rewards = [
    {
      points: 100,
      reward: '1 Day Premium Trial',
      icon: Trophy,
    },
    {
      points: 500,
      reward: '1 Week Premium Trial',
      icon: Gift,
    },
    {
      points: 1000,
      reward: '1 Month Free Premium',
      icon: Star,
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-br from-amber-400 to-yellow-500 p-6 rounded-t-3xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-8 h-8 text-white" />
              <h2 className="text-2xl font-bold text-white">Buddy Points</h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            >
              ×
            </button>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-white/80 text-sm mb-1">Your Balance</p>
            <p className="text-4xl font-bold text-white">{currentPoints} pts</p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* What are Buddy Points */}
          <div>
            <p className="text-gray-700 mb-4">
              Buddy Points reward you for being an active and engaged member of the SportsBuddy community. 
              Earn points by completing activities and redeem them for exclusive rewards!
            </p>
          </div>

          {/* Ways to Earn */}
          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-600" />
              Ways to Earn Points
            </h3>
            <div className="space-y-3">
              {ways.map((way) => (
                <div
                  key={way.title}
                  className="flex items-start gap-3 p-3 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl border border-amber-100"
                >
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <way.icon className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-gray-900">{way.title}</h4>
                      <span className="text-amber-600 font-bold text-sm">+{way.points}</span>
                    </div>
                    <p className="text-xs text-gray-600">{way.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rewards */}
          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Gift className="w-5 h-5 text-purple-600" />
              Redeem Rewards
            </h3>
            <div className="space-y-3">
              {rewards.map((reward) => (
                <div
                  key={reward.points}
                  className="flex items-center justify-between p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                      <reward.icon className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{reward.reward}</p>
                      <p className="text-xs text-purple-600 font-semibold">{reward.points} points</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-purple-300 text-purple-600 hover:bg-purple-100"
                    disabled={currentPoints < reward.points}
                  >
                    {currentPoints >= reward.points ? 'Redeem' : 'Locked'}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
          >
            Got It!
          </Button>
        </div>
      </div>
    </div>
  );
}