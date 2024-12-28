import React from 'react';
import { User } from '../../types/collaboration';
import { motion, AnimatePresence } from 'framer-motion';

interface PresenceIndicatorProps {
  users: User[];
  maxDisplayed?: number;
}

export const PresenceIndicator: React.FC<PresenceIndicatorProps> = ({ 
  users,
  maxDisplayed = 3
}) => {
  const displayedUsers = users.slice(0, maxDisplayed);
  const remainingCount = Math.max(0, users.length - maxDisplayed);

  return (
    <div className="flex items-center space-x-1">
      <div className="flex -space-x-2">
        <AnimatePresence>
          {displayedUsers.map((user) => (
            <motion.div
              key={user.id}
              initial={{ scale: 0, x: 20 }}
              animate={{ scale: 1, x: 0 }}
              exit={{ scale: 0, x: -20 }}
              className="relative"
              title={`${user.name} (${user.status})`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full border-2 border-white"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center border-2 border-white">
                  <span className="text-sm font-medium text-gray-600">
                    {user.name.charAt(0)}
                  </span>
                </div>
              )}
              <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                user.status === 'online' ? 'bg-green-400' :
                user.status === 'away' ? 'bg-yellow-400' :
                'bg-gray-400'
              }`} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {remainingCount > 0 && (
        <div className="ml-2 text-sm text-gray-500">
          +{remainingCount} more
        </div>
      )}
    </div>
  );
}; 