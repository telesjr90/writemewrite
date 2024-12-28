import React from 'react';
import { Comment } from '../../types/collaboration';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface CommentContentProps {
  comment: Comment;
  onReply: () => void;
}

export const CommentContent: React.FC<CommentContentProps> = ({ comment, onReply }) => {
  const { user } = useAuth();

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2">
          <div className="font-medium">{comment.userName}</div>
          <div className="text-sm text-gray-500">
            {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
          </div>
          {comment.replyTo && (
            <div className="text-sm text-gray-500">
              replying to {comment.replyToUserName}
            </div>
          )}
        </div>
        {user?.id === comment.userId && (
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Comment options"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="text-gray-700 whitespace-pre-wrap">{comment.content}</div>
      <div className="flex items-center space-x-4 text-sm">
        <button
          onClick={onReply}
          className="text-gray-500 hover:text-gray-700 flex items-center space-x-1"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
            />
          </svg>
          <span>Reply</span>
        </button>
      </div>
    </div>
  );
}; 