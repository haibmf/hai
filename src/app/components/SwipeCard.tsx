import { motion, useMotionValue, useTransform, PanInfo } from 'motion/react';
import { User } from '../types';
import { MapPin, Trophy, Heart, X } from 'lucide-react';
import { Button } from './ui/button';

interface SwipeCardProps {
  user: User;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  style?: React.CSSProperties;
}

export function SwipeCard({ user, onSwipeLeft, onSwipeRight, style }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100) {
      onSwipeRight();
    } else if (info.offset.x < -100) {
      onSwipeLeft();
    }
  };

  const skillLevelColor = {
    Beginner: 'bg-green-500',
    Intermediate: 'bg-orange-500',
    Advanced: 'bg-red-500',
  };

  return (
    <motion.div
      className="absolute w-full h-full"
      style={{
        x,
        rotate,
        opacity,
        ...style,
      }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
    >
      <div className="relative w-full h-full bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Profile Image */}
        <div className="relative h-[70%]">
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-200 to-pink-200 flex items-center justify-center">
              <div className="text-6xl text-white font-bold">{user.name.charAt(0)}</div>
            </div>
          )}
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Distance Badge */}
          {user.distance !== undefined && (
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-600" />
              <span className="font-semibold text-sm">{user.distance.toFixed(1)} km</span>
            </div>
          )}

          {/* Name and Age */}
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-white text-3xl font-bold mb-1">
              {user.name}{user.age ? `, ${user.age}` : ''}
            </h2>
            <p className="text-white/90 text-sm flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {user.location}
            </p>
          </div>
        </div>

        {/* Profile Info */}
        <div className="h-[30%] p-4 flex flex-col justify-between">
          {/* Bio */}
          {user.bio && (
            <p className="text-gray-700 text-sm line-clamp-2">{user.bio}</p>
          )}

          {/* Sports Tags */}
          <div className="flex flex-wrap gap-2">
            {user.sports.map((sport) => (
              <span
                key={sport}
                className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-medium"
              >
                {sport}
              </span>
            ))}
          </div>

          {/* Skill Level & Buddy Points */}
          <div className="flex items-center justify-between">
            {user.skillLevel && (
              <div className="flex items-center gap-2">
                <span className={`${skillLevelColor[user.skillLevel]} w-2 h-2 rounded-full`} />
                <span className="text-xs text-gray-600">{user.skillLevel}</span>
              </div>
            )}
            {user.buddyPoints !== undefined && (
              <div className="flex items-center gap-1 text-amber-600">
                <Trophy className="w-4 h-4" />
                <span className="text-xs font-semibold">{user.buddyPoints} pts</span>
              </div>
            )}
          </div>
        </div>

        {/* Swipe Action Buttons */}
        <div className="absolute bottom-[-80px] left-0 right-0 flex justify-center gap-6">
          <Button
            onClick={onSwipeLeft}
            size="lg"
            variant="outline"
            className="w-16 h-16 rounded-full border-2 border-red-500 bg-white hover:bg-red-50 shadow-lg"
          >
            <X className="w-8 h-8 text-red-500" />
          </Button>
          <Button
            onClick={onSwipeRight}
            size="lg"
            variant="outline"
            className="w-16 h-16 rounded-full border-2 border-green-500 bg-white hover:bg-green-50 shadow-lg"
          >
            <Heart className="w-8 h-8 text-green-500" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}