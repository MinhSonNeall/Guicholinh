import React, { createContext, useContext, useCallback, useEffect, useMemo, useState, useRef } from 'react';
import type { Product } from '../types';
import { useAuth } from './AuthContext';
import wishlistApi from '../api/wishlistApi';

/** Returns a user-specific localStorage key to isolate wishlists per account */
const getWishlistStorageKey = (userId?: number): string =>
    userId ? `wishlist_${userId}` : 'wishlist_guest';

interface WishlistContextType {
    wishlistItems: Product[];
    itemCount: number;
    isInWishlist: (productId: number) => boolean;
    addToWishlist: (product: Product) => boolean;
    removeFromWishlist: (productId: number) => void;
    toggleWishlist: (product: Product) => boolean;
    clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const parseStoredWishlist = (raw: string | null): Product[] => {
    if (!raw) {
        return [];
    }

    try {
        const parsed = JSON.parse(raw) as Product[];
        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.filter((item) => typeof item?.id === 'number');
    } catch {
        return [];
    }
};

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isAuthenticated, currentUser } = useAuth();
    const storageKey = getWishlistStorageKey(currentUser?.id);
    const prevUserIdRef = useRef<number | undefined>(currentUser?.id);
    const [wishlistItems, setWishlistItems] = useState<Product[]>(() =>
        parseStoredWishlist(localStorage.getItem(storageKey))
    );

    // Reset wishlist when user changes (login/logout/switch account)
    useEffect(() => {
        if (prevUserIdRef.current === currentUser?.id) {
            return;
        }
        prevUserIdRef.current = currentUser?.id;

        const newKey = getWishlistStorageKey(currentUser?.id);
        setWishlistItems(parseStoredWishlist(localStorage.getItem(newKey)));
    }, [currentUser?.id]);

    // Fetch wishlist from API when authenticated user changes
    useEffect(() => {
        if (!isAuthenticated || !currentUser?.id) {
            return;
        }

        const fetchFromApi = async () => {
            try {
                const items = await wishlistApi.getWishlist();
                const products: Product[] = items
                    .filter((item) => item.product != null)
                    .map((item) => item.product);

                setWishlistItems(products);
                localStorage.setItem(getWishlistStorageKey(currentUser.id), JSON.stringify(products));
            } catch (error) {
                console.error('Failed to fetch wishlist from API:', error);
            }
        };

        void fetchFromApi();
    }, [isAuthenticated, currentUser?.id]);

    // Persist to localStorage whenever items change
    useEffect(() => {
        localStorage.setItem(getWishlistStorageKey(currentUser?.id), JSON.stringify(wishlistItems));
    }, [wishlistItems, currentUser?.id]);

    const isInWishlist = useCallback(
        (productId: number): boolean => {
            return wishlistItems.some((item) => item.id === productId);
        },
        [wishlistItems]
    );

    const addToWishlist = useCallback(
        (product: Product): boolean => {
            if (!product || typeof product.id !== 'number') {
                return false;
            }

            if (wishlistItems.some((item) => item.id === product.id)) {
                return false;
            }

            setWishlistItems((prev) => [product, ...prev]);

            // Sync to API if authenticated
            if (isAuthenticated) {
                wishlistApi.addToWishlist(product.id).catch((err) => {
                    console.error('Failed to sync addToWishlist:', err);
                });
            }

            return true;
        },
        [wishlistItems, isAuthenticated]
    );

    const removeFromWishlist = useCallback(
        (productId: number): void => {
            setWishlistItems((prev) => prev.filter((item) => item.id !== productId));

            // Sync to API if authenticated
            if (isAuthenticated) {
                wishlistApi.removeFromWishlist(productId).catch((err) => {
                    console.error('Failed to sync removeFromWishlist:', err);
                });
            }
        },
        [isAuthenticated]
    );

    const toggleWishlist = useCallback(
        (product: Product): boolean => {
            if (!product || typeof product.id !== 'number') {
                return false;
            }

            if (wishlistItems.some((item) => item.id === product.id)) {
                removeFromWishlist(product.id);
                return false;
            }

            setWishlistItems((prev) => [product, ...prev]);

            // Sync to API if authenticated
            if (isAuthenticated) {
                wishlistApi.addToWishlist(product.id).catch((err) => {
                    console.error('Failed to sync toggleWishlist (add):', err);
                });
            }

            return true;
        },
        [wishlistItems, isAuthenticated, removeFromWishlist]
    );

    const clearWishlist = useCallback((): void => {
        setWishlistItems([]);

        // Sync to API if authenticated
        if (isAuthenticated) {
            wishlistApi.clearWishlist().catch((err) => {
                console.error('Failed to sync clearWishlist:', err);
            });
        }
    }, [isAuthenticated]);

    const value = useMemo(
        () => ({
            wishlistItems,
            itemCount: wishlistItems.length,
            isInWishlist,
            addToWishlist,
            removeFromWishlist,
            toggleWishlist,
            clearWishlist
        }),
        [wishlistItems, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist]
    );

    return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = (): WishlistContextType => {
    const context = useContext(WishlistContext);
    if (!context) {
        throw new Error('useWishlist must be used within WishlistProvider');
    }

    return context;
};
