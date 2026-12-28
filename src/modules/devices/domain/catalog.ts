import type {Device} from './device.js';
import type {DeviceProvider} from './provider.js';

/** A provider that is installed but could not list its devices. */
export type ProviderFailure = {
  label: string;
  reason: string;
};

export type Catalog = {
  devices: Device[];
  failures: ProviderFailure[];
  installedProviders: number;
};

function compareDevices(a: Device, b: Device): number {
  const runningFirst = Number(a.state === 'off') - Number(b.state === 'off');
  return (
    runningFirst || a.name.localeCompare(b.name, undefined, {numeric: true})
  );
}

/**
 * Lists the devices of every installed provider, in provider order and with the
 * running ones first. A provider that fails does not hide the others.
 */
export async function loadCatalog(
  providers: readonly DeviceProvider[],
): Promise<Catalog> {
  const catalog: Catalog = {devices: [], failures: [], installedProviders: 0};
  const listings = await Promise.allSettled(
    providers.map(async provider =>
      (await provider.isInstalled()) ? provider.listDevices() : null,
    ),
  );

  listings.forEach((listing, index) => {
    if (listing.status === 'rejected') {
      const {reason} = listing;
      catalog.installedProviders += 1;
      catalog.failures.push({
        label: providers[index]!.label,
        reason: reason instanceof Error ? reason.message : String(reason),
      });
    } else if (listing.value) {
      catalog.installedProviders += 1;
      catalog.devices.push(...listing.value.sort(compareDevices));
    }
  });
  return catalog;
}
