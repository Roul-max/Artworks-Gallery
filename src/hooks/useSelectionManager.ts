import { useState, useCallback } from 'react';
import { Artwork } from '../types/artwork';

export const useSelectionManager = () => {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [pendingSelectionCount, setPendingSelectionCount] = useState<number>(0);

  const isSelected = useCallback((id: number): boolean => {
    if (deselectedIds.has(id)) return false;
    if (selectedIds.has(id)) return true;

    if (pendingSelectionCount > 0) {
      const totalSelected = selectedIds.size - deselectedIds.size;
      return totalSelected < pendingSelectionCount;
    }

    return false;
  }, [selectedIds, deselectedIds, pendingSelectionCount]);

  const toggleSelection = useCallback((id: number) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
        setDeselectedIds(dPrev => new Set(dPrev).add(id));
      } else {
        newSet.add(id);
        setDeselectedIds(dPrev => {
          const newDSet = new Set(dPrev);
          newDSet.delete(id);
          return newDSet;
        });
      }
      return newSet;
    });
  }, []);

  const selectMultiple = useCallback((ids: number[]) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      ids.forEach(id => {
        if (!deselectedIds.has(id)) {
          newSet.add(id);
        }
      });
      return newSet;
    });
  }, [deselectedIds]);

  const deselectMultiple = useCallback((ids: number[]) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      ids.forEach(id => newSet.delete(id));
      return newSet;
    });
    setDeselectedIds(prev => {
      const newSet = new Set(prev);
      ids.forEach(id => newSet.add(id));
      return newSet;
    });
  }, []);

  const selectPage = useCallback((artworks: Artwork[]) => {
    const ids = artworks.map(a => a.id);
    selectMultiple(ids);
  }, [selectMultiple]);

  const deselectPage = useCallback((artworks: Artwork[]) => {
    const ids = artworks.map(a => a.id);
    deselectMultiple(ids);
  }, [deselectMultiple]);

  const applyBulkSelection = useCallback((count: number) => {
    setPendingSelectionCount(count);
  }, []);

  const getSelectedOnPage = useCallback((artworks: Artwork[]): Artwork[] => {
    return artworks.filter(artwork => isSelected(artwork.id));
  }, [isSelected]);

  const isPageFullySelected = useCallback((artworks: Artwork[]): boolean => {
    return artworks.length > 0 && artworks.every(artwork => isSelected(artwork.id));
  }, [isSelected]);

  const autoSelectForBulk = useCallback((artworks: Artwork[]) => {
    if (pendingSelectionCount === 0) return;

    const currentSelectedCount = selectedIds.size;
    if (currentSelectedCount >= pendingSelectionCount) {
      setPendingSelectionCount(0);
      return;
    }

    const needed = pendingSelectionCount - currentSelectedCount;
    const toSelect = artworks
      .filter(a => !selectedIds.has(a.id) && !deselectedIds.has(a.id))
      .slice(0, needed)
      .map(a => a.id);

    if (toSelect.length > 0) {
      selectMultiple(toSelect);
    }
  }, [pendingSelectionCount, selectedIds, deselectedIds, selectMultiple]);

  return {
    selectedIds,
    deselectedIds,
    isSelected,
    toggleSelection,
    selectPage,
    deselectPage,
    applyBulkSelection,
    getSelectedOnPage,
    isPageFullySelected,
    autoSelectForBulk,
    totalSelectedCount: selectedIds.size,
  };
};
