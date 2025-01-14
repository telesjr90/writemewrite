import { useCallback, useEffect, useRef, useState } from 'react';

interface AutoSaveOptions {
  content: string;
  onSave: (content: string) => Promise<void>;
  delay?: number;
  enabled?: boolean;
}

export const useAutoSave = ({
  content,
  onSave,
  delay = 1000,
  enabled = true,
}: AutoSaveOptions) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const contentRef = useRef(content);

  const save = useCallback(async () => {
    if (!enabled || contentRef.current === '') return;

    try {
      setIsSaving(true);
      await onSave(contentRef.current);
      setLastSaved(new Date());
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setIsSaving(false);
    }
  }, [enabled, onSave]);

  useEffect(() => {
    contentRef.current = content;

    if (!enabled) return;

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(save, delay);

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [content, delay, enabled, save]);

  // Save on window unload
  useEffect(() => {
    if (!enabled) return;

    const handleUnload = () => {
      if (contentRef.current !== '') {
        onSave(contentRef.current);
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [enabled, onSave]);

  return {
    isSaving,
    lastSaved,
    save: () => save(), // Manual save trigger
  };
};
