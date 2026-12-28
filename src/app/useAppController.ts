import {
  currentLanguage,
  messages,
  nextLanguage,
  saveLanguage,
  setLanguage,
} from '../shared/i18n/index.js';
import {useCallback, useState} from 'react';
import {
  useCatalog,
  usePowerActions,
  type Device,
  type DeviceProvider,
} from '../modules/devices/index.js';
import type {Notice} from '../shared/ui/NoticeLine.js';

/** Navigation and the state that outlives each screen. */
export function useAppController(providers: readonly DeviceProvider[]) {
  const [notice, setNotice] = useState<Notice | null>(null);
  // Changing it renders every text again.
  const [language, setLanguageState] = useState(currentLanguage);
  const [configuring, setConfiguring] = useState<Device | null>(null);
  const [controlling, setControlling] = useState<Device | null>(null);
  const [lastDevice, setLastDevice] = useState<Device | null>(null);
  const {catalog, loading, refresh} = useCatalog(providers);
  const power = usePowerActions({
    providers,
    notify: setNotice,
    onFinished: refresh,
  });

  const openSettings = useCallback((device: Device) => {
    setLastDevice(device);
    setConfiguring(device);
  }, []);

  const openRemote = useCallback((device: Device) => {
    setLastDevice(device);
    setControlling(device);
  }, []);

  const closeRemote = useCallback(() => setControlling(null), []);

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
    power,
    notice,
    setNotice,
    configuring,
    controlling,
    lastDevice,
    openRemote,
    closeRemote,
    openSettings,
    closeSettings,
  };
}
