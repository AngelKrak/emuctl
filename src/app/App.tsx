import {
  deviceKey,
  DeviceListScreen,
  SettingsScreen,
  type DeviceProvider,
} from '../modules/devices/index.js';
import {useAppController} from './useAppController.js';

/** The interactive interface. */
export function App({providers}: {providers: readonly DeviceProvider[]}) {
  const app = useAppController(providers);
  const {configuring, lastDevice} = app;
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
      onChangeLanguage={app.changeLanguage}
      onRefresh={() => void app.refresh()}
    />
  );
}
