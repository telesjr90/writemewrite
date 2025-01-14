import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { templateService } from '../services';
import { templateActions, templateSelectors } from '../store/templateSlice';
import { TemplateHookResult } from '../types';

/**
 * Hook for managing template item data and state
 * @param id - Template item ID
 * @returns Template hook result
 */
export const useTemplate = (id: string): TemplateHookResult => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Get item from Redux store
  const item = useSelector(templateSelectors.selectById(id));

  const fetchItem = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await templateService.getItem(id);
      dispatch(templateActions.setItem(data));
      return data;
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Failed to fetch template item');
      setError(error);
      return null;
    } finally {
      setLoading(false);
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (!item) {
      void fetchItem();
    }
  }, [item, fetchItem]);

  const refetch = useCallback(async () => {
    const data = await fetchItem();
    if (data) {
      dispatch(templateActions.setItem(data));
    }
  }, [fetchItem, dispatch]);

  return {
    data: item || null,
    loading,
    error,
    refetch,
  };
};
