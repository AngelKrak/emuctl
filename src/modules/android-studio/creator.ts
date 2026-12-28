import {messages} from '../../shared/i18n/index.js';
import type {DeviceCreator} from '../devices/index.js';
import {readAvd, readAvds} from './data/avdFiles.js';
import {createAvd, readHardwareProfiles} from './data/avdManager.js';
import {editConfig} from './data/configFile.js';
import {readHost} from './data/host.js';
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
    const id = toAvdId(name);
    // macOS does not tell upper from lower case in file names.
    const taken = (await readAvds(sdk)).some(
      avd => avd.id.toLowerCase() === id.toLowerCase(),
    );
    if (taken) {
      throw new Error(messages().create.nameTaken(name));
    }
    await createAvd(sdk, {id, systemImage: systemId, profile: modelId});
    const {config, directory} = await readAvd(sdk, id);
    await editConfig(
      directory,
      newAvdChanges(config, {id, name, host: readHost()}),
    );
    return id;
  },
};
