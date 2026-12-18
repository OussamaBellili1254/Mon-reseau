import { useCallback, useEffect, useState } from 'react';
import { persist, readStored } from './utils';

const STORAGE_KEY = 'mr-favorites-v1';
const CHANGE_EVENT = 'mr-favorites-change';

function currentFavorites() {
  return readStored<string[]>(STORAGE_KEY, []).filter((id) => typeof id === 'string');
}

function publishFavorites(ids: string[]) {
  persist(STORAGE_KEY, ids);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: ids }));
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(currentFavorites);

  useEffect(() => {
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail;
      setFavoriteIds(Array.isArray(detail) ? detail : currentFavorites());
    };
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    const current = currentFavorites();
    publishFavorites(current.includes(id) ? current.filter((favoriteId) => favoriteId !== id) : [...current, id]);
  }, []);
  const removeFavorite = useCallback((id: string) => publishFavorites(currentFavorites().filter((favoriteId) => favoriteId !== id)), []);
  const clearFavorites = useCallback(() => publishFavorites([]), []);
  const isFavorite = useCallback((id: string) => favoriteIds.includes(id), [favoriteIds]);

  return { favoriteIds, isFavorite, toggleFavorite, removeFavorite, clearFavorites };
}
