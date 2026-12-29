import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { getDatabase } from '../data/db/database';
import type { NewProduct, Product, ProductStatus } from '../data/models/product';
import { productRepository } from '../services/container';
import { syncExpiryNotifications } from '../services/notifications/expiryNotificationService';

interface Fridge {
  status: 'loading' | 'ready' | 'error';
  /** Aktif ürünler, tarihi en yakın olan önce. */
  products: Product[];
  /** Kalan gün hesabının dayandığı an; uygulama öne gelince tazelenir. */
  now: Date;
  add(input: NewProduct): Promise<void>;
  update(id: string, input: NewProduct): Promise<void>;
  setStatus(id: string, status: ProductStatus): Promise<void>;
  reload(): Promise<void>;
}

const FridgeContext = createContext<Fridge | null>(null);

export function FridgeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Pick<Fridge, 'status' | 'products' | 'now'>>({ status: 'loading', products: [], now: new Date() });

  const refresh = useCallback(async (askPermission: boolean) => {
    const products = await productRepository.listActive();
    setState({ status: 'ready', products, now: new Date() });
    // Bildirim eşitlemesi ekranı bekletmez; hatasını kendi günlüğe yazar.
    void syncExpiryNotifications(getDatabase, products, { askPermission });
  }, []);

  const reload = useCallback(async () => {
    try {
      await refresh(false);
    } catch (e) {
      console.error('Buzdolabı okunamadı:', e);
      setState((s) => ({ ...s, status: 'error' }));
    }
  }, [refresh]);

  useEffect(() => {
    // İlk yükleme: veritabanı dış sistemdir, sonuç gelince durum güncellenir.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void reload();
    });
    return () => sub.remove();
  }, [reload]);

  const value = useMemo<Fridge>(
    () => ({
      ...state,
      reload,
      add: async (input) => {
        await productRepository.add(input);
        await refresh(true);
      },
      update: async (id, input) => {
        await productRepository.update(id, input);
        await refresh(true);
      },
      setStatus: async (id, status) => {
        await productRepository.setStatus(id, status);
        await refresh(false);
      },
    }),
    [state, reload, refresh],
  );

  return <FridgeContext value={value}>{children}</FridgeContext>;
}

export function useFridge(): Fridge {
  const v = use(FridgeContext);
  if (!v) throw new Error('useFridge, FridgeProvider içinde kullanılmalı.');
  return v;
}
