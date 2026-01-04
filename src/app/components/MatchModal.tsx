import { motion } from 'motion/react';
import { User } from '../types';
import { MessageCircle, X } from 'lucide-react';
import { Button } from './ui/button';

interface MatchModalProps {
  user: User;
  onClose: () => void;
  onSendMessage: () => void;
}

export function MatchModal({ user, onClose, onSendMessage }: MatchModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        className="bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 rounded-3xl p-8 max-w-md w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/80 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Match Header */}
        <div className="text-center mb-6">
          <motion.h2
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="text-4xl font-bold text-white mb-2"
          >
            It's a Match! 🎉
          </motion.h2>
          <p className="text-white/90">
            You and {user.name} both want to be sports buddies!
          </p>
        </div>

        {/* Profile Image */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={user.name}
              className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white shadow-2xl"
            />
          ) : (
            <div className="w-32 h-32 rounded-full mx-auto bg-white flex items-center justify-center border-4 border-white shadow-2xl">
              <div className="text-4xl text-orange-600 font-bold">{user.name.charAt(0)}</div>
            </div>
          )}
        </motion.div>

        {/* User Info */}
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-white mb-2">
            {user.name}{user.age ? `, ${user.age}` : ''}
          </h3>
          <div className="flex flex-wrap gap-2 justify-center">
            {user.sports.map((sport) => (
              <span
                key={sport}
                className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm"
              >
                {sport}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={onSendMessage}
            className="flex-1 bg-white text-pink-600 hover:bg-gray-100 h-12 rounded-full font-semibold"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Send Message
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-2 border-white text-white bg-transparent hover:bg-white/10 h-12 rounded-full font-semibold"
          >
            Keep Swiping
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}