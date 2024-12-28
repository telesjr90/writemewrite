import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCollaboration } from '../../contexts/CollaborationContext';
import { Version } from '../../types/collaboration';
import { DiffView } from './DiffView';
import { useAISuggestions } from '../../hooks/useAISuggestions';

interface ConflictResolverProps {
  analysisId: string;
  onResolved: () => void;
}

export const ConflictResolver: React.FC<ConflictResolverProps> = ({
  analysisId,
  onResolved
}) => {
  const { state, createVersion } = useCollaboration();
  const [selectedChanges, setSelectedChanges] = useState<Record<string, boolean>>({});
  const [mergeMessage, setMergeMessage] = useState('');
  const [showDiff, setShowDiff] = useState(false);
  const [autoMergeEnabled, setAutoMergeEnabled] = useState(false);
  const { suggestions, loading: suggestionsLoading } = useAISuggestions();

  const conflictingVersions = state.versions[analysisId] || [];
  const currentVersion = state.currentVersion;

  const conflicts = useMemo(() => {
    return conflictingVersions.reduce((acc, version) => {
      version.changes.forEach(change => {
        const key = `${change.type}-${change.data.id}`;
        if (!acc[key]) {
          acc[key] = [];
        }
        acc[key].push({ version, change });
      });
      return acc;
    }, {} as Record<string, Array<{ version: Version; change: any }>>);
  }, [conflictingVersions]);

  const handleChangeSelection = (changeId: string) => {
    setSelectedChanges(prev => ({
      ...prev,
      [changeId]: !prev[changeId]
    }));
  };

  const handleAutoMerge = () => {
    setAutoMergeEnabled(true);
    // Auto-select non-conflicting changes
    const autoSelected = { ...selectedChanges };
    Object.entries(conflicts).forEach(([key, conflictList]) => {
      if (conflictList.length === 1) {
        autoSelected[conflictList[0].version.id] = true;
      }
    });
    setSelectedChanges(autoSelected);
  };

  const handleMerge = async () => {
    if (!mergeMessage.trim()) return;

    try {
      const selectedChangesList = Object.entries(selectedChanges)
        .filter(([_, selected]) => selected)
        .map(([changeId]) => changeId);

      await createVersion({
        message: mergeMessage,
        changes: selectedChangesList.map(changeId => ({
          type: 'merge',
          action: 'merge',
          data: { changeId }
        }))
      });

      onResolved();
    } catch (error) {
      console.error('Failed to merge changes:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Resolve Conflicts</h3>
        <div className="space-x-2">
          <button
            onClick={() => setShowDiff(!showDiff)}
            className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
          >
            {showDiff ? 'Hide Diff' : 'Show Diff'}
          </button>
          <button
            onClick={handleAutoMerge}
            disabled={autoMergeEnabled}
            className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Auto Merge
          </button>
        </div>
      </div>
      
      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
        <p className="text-sm text-yellow-800">
          {Object.keys(conflicts).length} conflicts found.
          {autoMergeEnabled && ' Auto-merge has selected non-conflicting changes.'}
        </p>
      </div>

      <div className="space-y-2">
        {Object.entries(conflicts).map(([key, conflictList]) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border rounded-lg overflow-hidden"
          >
            <div className="bg-gray-50 p-3 border-b">
              <h4 className="font-medium">
                Conflict in {key}
                {conflictList.length > 1 && (
                  <span className="ml-2 text-sm text-red-600">
                    {conflictList.length} conflicting changes
                  </span>
                )}
              </h4>
            </div>
            
            {showDiff && (
              <div className="p-4 border-b bg-gray-50">
                <DiffView 
                  original={conflictList[0].change.data}
                  modified={conflictList[1]?.change.data}
                />
              </div>
            )}

            <div className="divide-y">
              {conflictList.map(({ version, change }) => (
                <div key={version.id} className="p-4">
                  <div className="flex items-start space-x-4">
                    <input
                      type="checkbox"
                      checked={selectedChanges[version.id] || false}
                      onChange={() => handleChangeSelection(version.id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="font-medium">{version.message}</div>
                      <div className="mt-2 text-sm text-gray-600">
                        {change.type}: {change.action}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {suggestionsLoading ? (
        <div className="text-center py-4">
          <span className="text-sm text-gray-500">Analyzing conflicts...</span>
        </div>
      ) : suggestions.length > 0 && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Merge Suggestions</h4>
          <ul className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="text-sm text-blue-800">
                {suggestion.content}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        <textarea
          value={mergeMessage}
          onChange={(e) => setMergeMessage(e.target.value)}
          placeholder="Describe the merge resolution..."
          className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
        <div className="flex justify-end space-x-2">
          <button
            onClick={onResolved}
            className="px-4 py-2 text-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleMerge}
            disabled={!mergeMessage.trim() || !Object.values(selectedChanges).some(Boolean)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
          >
            Merge Selected Changes
          </button>
        </div>
      </div>
    </div>
  );
}; 