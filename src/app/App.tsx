import {
  CreateDeviceScreen,
  DeviceListScreen,
  SettingsScreen,
  type DeviceProvider,
} from '../modules/devices/index.js';
import {TvRemoteScreen} from '../modules/tv-remote/index.js';
import {useAppController} from './useAppController.js';

/** The interactive interface. */
export function App({providers}: {providers: readonly DeviceProvider[]}) {
  const app = useAppController(providers);
  const {configuring, controlling, creating, lastKey} = app;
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
  if (creating) {
    return (
      <CreateDeviceScreen
        providers={providers}
        takenNames={app.catalog.devices.map(({name}) => name)}
        onCreated={app.finishCreation}
        onCancel={app.closeCreator}
      />
    );
  }
  return (
    <DeviceListScreen
      providers={providers}
      catalog={app.catalog}
      loading={app.loading}
      tasks={app.actions.tasks}
      notice={app.notice}
      initialKey={lastKey}
      notify={app.setNotice}
      onAction={app.actions.run}
      onConfigure={app.openSettings}
      onOpenRemote={app.openRemote}
      onCreate={app.openCreator}
      onChangeLanguage={app.changeLanguage}
      onRefresh={() => void app.refresh()}
    />
  );
}
