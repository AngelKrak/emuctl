import {
  deviceKey,
  DeviceListScreen,
  SettingsScreen,
  type DeviceProvider,
} from '../modules/devices/index.js';
import {TvRemoteScreen} from '../modules/tv-remote/index.js';
import {useAppController} from './useAppController.js';

/** The interactive interface. */
export function App({providers}: {providers: readonly DeviceProvider[]}) {
  const app = useAppController(providers);
  const {configuring, controlling, lastDevice} = app;
  const editor = providers.find(
    ({id}) => id === configuring?.provider,
  )?.settings;

  if (configuring && editor) {
    return (
      <SettingsScreen
        device={configuring}
        editor={editor}
        onClose={app.closeSettings}
      />
    );
  }
  if (controlling?.serial) {
    return (
      <TvRemoteScreen
        name={controlling.name}
        serial={controlling.serial}
        onClose={app.closeRemote}
      />
    );
  }
  return (
    <DeviceListScreen
      providers={providers}
      catalog={app.catalog}
      loading={app.loading}
      tasks={app.power.tasks}
      notice={app.notice}
      initialKey={lastDevice && deviceKey(lastDevice)}
      notify={app.setNotice}
      onPower={app.power.run}
      onConfigure={app.openSettings}
      onOpenRemote={app.openRemote}
      onChangeLanguage={app.changeLanguage}
      onRefresh={() => void app.refresh()}
    />
  );
}
