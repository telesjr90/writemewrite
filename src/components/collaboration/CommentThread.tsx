import React, { useState } from 'react';
import { Comment, User } from '../../types/collaboration';
import { useAuth } from '../../contexts/AuthContext';
import { useCollaboration } from '../../contexts/CollaborationContext';
import { motion, AnimatePresence } from 'framer-motion';

interface CommentThreadProps {
  comments: Comment[];
  analysisId: string;
}

export const CommentThread: React.FC<CommentThreadProps> = ({
  comments,
  analysisId
}) => {
  const { user } = useAuth();
  const { addComment, updateComment } = useCollaboration();
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    addComment({
      content: newComment,
      analysisId,
      replyTo,
      reactions: {}
    });

    setNewComment('');
    setReplyTo(null);
  };

  const handleReaction = (commentId: string, emoji: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (!comment || !user) return;

    const reactions = { ...comment.reactions };
    const userReactions = reactions[emoji] || [];

    if (userReactions.includes(user.id)) {
      reactions[emoji] = userReactions.filter(id => id !== user.id);
      if (reactions[emoji].length === 0) {
        delete reactions[emoji];
      }
    } else {
      reactions[emoji] = [...userReactions, user.id];
    }

    updateComment({ ...comment, reactions });
  };

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {comments.map((comment) => (
          <motion.div
            key={comment.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg shadow p-4"
          >
            {/* Comment content */}
            <CommentContent comment={comment} onReply={() => setReplyTo(comment.id)} />
            
            {/* Reactions */}
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(comment.reactions).map(([emoji, users]) => (
                <button
                  key={emoji}
                  onClick={() => handleReaction(comment.id, emoji)}
                  className={`px-2 py-1 rounded-full text-sm ${
                    user && users.includes(user.id)
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {emoji} {users.length}
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* New comment form */}
      <form onSubmit={handleSubmit} className="mt-4">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
        <div className="mt-2 flex justify-end space-x-2">
          {replyTo && (
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="px-4 py-2 text-gray-600"
            >
              Cancel Reply
            </button>
          )}
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
          >
            {replyTo ? 'Reply' : 'Comment'}
          </button>
        </div>
      </form>
    </div>
  );
}; 