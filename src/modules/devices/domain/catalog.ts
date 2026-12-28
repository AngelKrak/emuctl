import type {Device, ProviderId} from './device.js';
import type {DeviceProvider} from './provider.js';

/** What one provider answered. */
export type ProviderListing = {
  installed: boolean;
  devices: Device[];
  /** Why it could not list its devices, or `null` if it could. */
  failure: string | null;
};

export type ProviderListings = ReadonlyMap<ProviderId, ProviderListing>;

export type Catalog = {
  devices: Device[];
  /** Providers that are installed but could not list their devices. */
  failures: {label: string; reason: string}[];
  installedProviders: number;
};

function compareDevices(a: Device, b: Device): number {
  const runningFirst = Number(a.state === 'off') - Number(b.state === 'off');
  return (
    runningFirst || a.name.localeCompare(b.name, undefined, {numeric: true})
  );
}

/** Lists the devices of one provider. Never rejects. */
export async function listProvider(
  provider: DeviceProvider,
): Promise<ProviderListing> {
  try {
    if (!(await provider.isInstalled())) {
      return {installed: false, devices: [], failure: null};
    }
    const devices = await provider.listDevices();
    return {
      installed: true,
      devices: devices.sort(compareDevices),
      failure: null,
    };
  } catch (error) {
    return {installed: true, devices: [], failure: (error as Error).message};
  }
}

/** Joins the listings that have arrived so far, in provider order. */
export function buildCatalog(
  providers: readonly DeviceProvider[],
  listings: ProviderListings,
): Catalog {
  const catalog: Catalog = {devices: [], failures: [], installedProviders: 0};
  for (const {id, label} of providers) {
    const listing = listings.get(id);
    if (!listing?.installed) {
      continue;
    }
    catalog.installedProviders += 1;
    catalog.devices.push(...listing.devices);
    if (listing.failure !== null) {
      catalog.failures.push({label, reason: listing.failure});
    }
  }
  return catalog;
}

/** Lists the devices of every provider at once. */
export async function loadCatalog(
  providers: readonly DeviceProvider[],
): Promise<Catalog> {
  const entries = await Promise.all(
    providers.map(
      async provider => [provider.id, await listProvider(provider)] as const,
    ),
  );
  return buildCatalog(providers, new Map(entries));
}
