import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  buildCatalog,
  listProvider,
  type ProviderListings,
} from '../domain/catalog.js';
import type {ProviderId} from '../domain/device.js';
import {pollDelay} from '../domain/pollDelay.js';
import type {DeviceProvider} from '../domain/provider.js';

/**
 * Keeps the devices up to date, including changes made outside the tool. Each
 * provider loads on its own, so that slow ones do not hold the others.
 */
export function useCatalog(providers: readonly DeviceProvider[]) {
  const [listings, setListings] = useState<ProviderListings>(new Map());
  const [pending, setPending] = useState(0);
  const latestReads = useRef(new Map<ProviderId, number>());

  const read = useCallback(async (provider: DeviceProvider) => {
    const reads = latestReads.current;
    const number = (reads.get(provider.id) ?? 0) + 1;
    reads.set(provider.id, number);
    const listing = await listProvider(provider);
    // A read that started later knows better.
    if (reads.get(provider.id) === number) {
      setListings(current => new Map(current).set(provider.id, listing));
    }
  }, []);

  /** Reads one provider again, or all of them. */
  const refresh = useCallback(
    async (only?: ProviderId) => {
      const targets = providers.filter(({id}) => !only || id === only);
      setPending(count => count + targets.length);
      await Promise.all(
        targets.map(async provider => {
          await read(provider);
          setPending(count => count - 1);
        }),
      );
    },
    [providers, read],
  );

  useEffect(() => {
    const timers = new Map<ProviderId, NodeJS.Timeout>();
    let active = true;

    const poll = async (provider: DeviceProvider) => {
      const startedAt = Date.now();
      await read(provider);
      if (active) {
        const delay = pollDelay(Date.now() - startedAt);
        timers.set(
          provider.id,
          setTimeout(() => void poll(provider), delay),
        );
      }
    };
    providers.forEach(provider => void poll(provider));

    return () => {
      active = false;
      timers.forEach(clearTimeout);
    };
  }, [providers, read]);

  const catalog = useMemo(
    () => buildCatalog(providers, listings),
    [providers, listings],
  );
  const loading = pending > 0 || listings.size < providers.length;
  return {catalog, loading, refresh};
}
