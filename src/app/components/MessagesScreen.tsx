import { MessageCircle } from 'lucide-react';

export function MessagesScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center">
      <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
        <MessageCircle className="w-10 h-10 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Messages</h2>
      <p className="text-gray-600 mb-4">
        Start chatting with your matches to plan your next sports session!
      </p>
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm">
        Premium Feature - Upgrade to unlock
      </div>
    </div>
  );
}
