import { useEffect } from 'react';

/**
 * Hook to listen for administrative data deletions and trigger a refresh
 * @param {Function} onSync - Callback function to re-fetch data
 */
export const useAdminSync = (onSync) => {
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'admin_sync_timestamp') {
                console.log("Admin sync detected, refreshing data...");
                onSync();
            }
        };

        // Listen for changes from other tabs/windows
        window.addEventListener('storage', handleStorageChange);

        // Also check periodically in the same tab (since storage event only fires for other windows)
        let lastSync = localStorage.getItem('admin_sync_timestamp');
        const interval = setInterval(() => {
            const currentSync = localStorage.getItem('admin_sync_timestamp');
            if (currentSync !== lastSync) {
                lastSync = currentSync;
                onSync();
            }
        }, 2000);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(interval);
        };
    }, [onSync]);
};

export default useAdminSync;
