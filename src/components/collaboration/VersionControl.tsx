import React, { useState } from 'react';
import { Version } from '../../types/collaboration';
import { useCollaboration } from '../../contexts/CollaborationContext';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

interface VersionControlProps {
  analysisId: string;
}

export const VersionControl: React.FC<VersionControlProps> = ({ analysisId }) => {
  const { state, createVersion, switchVersion } = useCollaboration();
  const [message, setMessage] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const versions = state.versions[analysisId] || [];
  const currentVersion = state.currentVersion;

  const handleCreateVersion = async () => {
    if (!message.trim()) return;

    try {
      await createVersion({
        message,
        changes: [], // Will be populated by the context
      });
      setMessage('');
      setIsCreating(false);
    } catch (error) {
      console.error('Failed to create version:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Version History</h3>
        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg"
          disabled={!state.pendingChanges}
        >
          Create Version
        </button>
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white p-4 rounded-lg shadow"
          >
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Version description..."
              className="w-full p-2 border rounded-lg resize-none"
              rows={3}
            />
            <div className="mt-2 flex justify-end space-x-2">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 text-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateVersion}
                disabled={!message.trim()}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        {versions.map((version) => (
          <motion.div
            key={version.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`p-4 rounded-lg border ${
              version.id === currentVersion
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium">{version.message}</div>
                <div className="text-sm text-gray-500">
                  {formatDistanceToNow(new Date(version.timestamp), {
                    addSuffix: true,
                  })}
                </div>
              </div>
              {version.id !== currentVersion && (
                <button
                  onClick={() => switchVersion(version.id)}
                  className="text-blue-500 hover:text-blue-700"
                >
                  Switch to this version
                </button>
              )}
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {version.changes.length} changes
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}; 