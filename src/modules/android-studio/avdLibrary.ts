import {messages} from '../../shared/i18n/index.js';
import type {Device, DeviceCreator} from '../devices/index.js';
import {readAvd, readAvds} from './data/avdFiles.js';
import {createAvd, deleteAvd, readHardwareProfiles} from './data/avdManager.js';
import {editConfig} from './data/configFile.js';
import {duplicateAvd} from './data/duplicateAvd.js';
import {readHost} from './data/host.js';
import {isInUse} from './data/power.js';
import {requireSdk} from './data/sdkPaths.js';
import {readSystemImages} from './data/systemImages.js';
import {parseHardwareProfiles} from './domain/hardwareProfile.js';
import {newAvdChanges, toAvdId} from './domain/newAvd.js';
import {
  describeSystem,
  kindOf,
  packageOf,
  runsOn,
} from './domain/systemImage.js';

/** Gives a new AVD its id. @throws If another one already has it. */
async function reserveId(sdk: string, name: string): Promise<string> {
  const id = toAvdId(name);
  // macOS does not tell upper from lower case in file names.
  const taken = (await readAvds(sdk)).some(
    avd => avd.id.toLowerCase() === id.toLowerCase(),
  );
  if (taken) {
    throw new Error(messages().create.nameTaken(name));
  }
  return id;
}

/** Reads an AVD that is going to change. @throws If it is in use. */
export async function readStoppedAvd(sdk: string, id: string) {
  const avd = await readAvd(sdk, id);
  if (await isInUse(id, avd.directory)) {
    throw new Error(messages().errors.stopFirst);
  }
  return avd;
}

/** Copies an AVD with its apps and data. Returns the new id. */
export async function duplicate(device: Device, name: string): Promise<string> {
  const sdk = await requireSdk();
  const {config, directory} = await readStoppedAvd(sdk, device.id);
  const id = await reserveId(sdk, name);
  const copy = await duplicateAvd(directory, {
    id,
    target: config.get('target'),
  });
  await editConfig(copy, {AvdId: id, 'avd.ini.displayname': name});
  return id;
}

/** Deletes an AVD with its data. */
export async function remove({id}: Device): Promise<void> {
  const sdk = await requireSdk();
  await readStoppedAvd(sdk, id);
  await deleteAvd(sdk, id);
}

/** Creates AVDs with the system images of the SDK. */
export const creator: DeviceCreator = {
  async listSystems() {
    const sdk = await requireSdk();
    const [images, output] = await Promise.all([
      readSystemImages(sdk),
      readHardwareProfiles(sdk),
    ]);
    const profiles = parseHardwareProfiles(output);
    return images
      .filter(({abi}) => runsOn(process.arch, abi))
      .map(image => {
        const kind = kindOf(image.source.get('SystemImage.TagId') ?? '');
        return {
          id: packageOf(image),
          label: describeSystem(image),
          detail: image.source.get('SystemImage.TagDisplay') ?? image.variant,
          models: profiles
            .filter(profile => profile.kind === kind)
            .map(({id, name}) => ({id, label: name})),
        };
      });
  },

  async create({systemId, modelId, name}) {
    const sdk = await requireSdk();
    const id = await reserveId(sdk, name);
    await createAvd(sdk, {id, systemImage: systemId, profile: modelId});
    const {config, directory} = await readAvd(sdk, id);
    await editConfig(
      directory,
      newAvdChanges(config, {id, name, host: readHost()}),
    );
    return id;
  },
};
