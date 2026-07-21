import { useEffect } from 'react';

export function useUnsavedChangesWarning(dirtyCount) {
  useEffect(() => {
    function handleBeforeUnload(e) {
      if (dirtyCount > 0) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirtyCount]);
}
