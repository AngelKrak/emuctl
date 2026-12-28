import {
  currentLanguage,
  messages,
  nextLanguage,
  saveLanguage,
  setLanguage,
} from '../shared/i18n/index.js';
import {useCallback, useState} from 'react';
import {
  deviceKey,
  useCatalog,
  useDeviceActions,
  type Device,
  type DeviceProvider,
  type ProviderId,
} from '../modules/devices/index.js';
import type {Notice} from '../shared/ui/NoticeLine.js';

/** Navigation and the state that outlives each screen. */
export function useAppController(providers: readonly DeviceProvider[]) {
  const [notice, setNotice] = useState<Notice | null>(null);
  // Changing it renders every text again.
  const [language, setLanguageState] = useState(currentLanguage);
  const [configuring, setConfiguring] = useState<Device | null>(null);
  const [controlling, setControlling] = useState<Device | null>(null);
  const [creating, setCreating] = useState(false);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const {catalog, loading, refresh} = useCatalog(providers);
  const actions = useDeviceActions({
    providers,
    notify: setNotice,
    onFinished: refresh,
  });

  const openSettings = useCallback((device: Device) => {
    setLastKey(deviceKey(device));
    setConfiguring(device);
  }, []);

  const openRemote = useCallback((device: Device) => {
    setLastKey(deviceKey(device));
    setControlling(device);
  }, []);

  const closeRemote = useCallback(() => setControlling(null), []);

  const openCreator = useCallback(() => setCreating(true), []);

  const closeCreator = useCallback(() => setCreating(false), []);

  const finishCreation = useCallback(
    (created: {provider: ProviderId; id: string}, name: string) => {
      setCreating(false);
      setLastKey(deviceKey(created));
      setNotice({tone: 'success', text: messages().create.created(name)});
      void refresh(created.provider);
    },
    [refresh],
  );

  const closeSettings = useCallback(
    (outcome: {saved: boolean; notice: Notice | null}) => {
      setConfiguring(null);
      setNotice(outcome.notice);
      if (outcome.saved) {
        void refresh(configuring?.provider);
      }
    },
    [refresh, configuring],
  );

  const changeLanguage = useCallback(() => {
    const next = nextLanguage(language);
    setLanguage(next);
    setLanguageState(next);
    saveLanguage(next).catch((error: Error) => {
      const text = messages().errors.languageNotSaved(error.message);
      setNotice({tone: 'error', text});
    });
  }, [language]);

  return {
    changeLanguage,
    catalog,
    loading,
    refresh,
    actions,
    notice,
    setNotice,
    configuring,
    controlling,
    creating,
    lastKey,
    openCreator,
    closeCreator,
    finishCreation,
    openRemote,
    closeRemote,
    openSettings,
    closeSettings,
  };
}
