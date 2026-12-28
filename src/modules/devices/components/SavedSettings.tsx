import {Box, Text} from 'ink';
import {messages} from '../../../shared/i18n/index.js';
import {usesLightProfile, type SettingsForm} from '../domain/settings.js';
import {styles} from './SavedSettings.styles.js';

/** The settings that a device has saved, without the screen shown above. */
export function SavedSettings({form}: {form: SettingsForm}) {
  return (
    <Box {...styles.container}>
      {usesLightProfile(form) && (
        <Text {...styles.profile}>✓ {messages().settings.lightProfile}</Text>
      )}
      {form.settings
        .filter(({key}) => key !== 'screen')
        .map(({key, label, value, options}) => (
          <Text key={key}>
            <Text dimColor>{label}:</Text>{' '}
            {options.find(option => option.value === value)?.label ?? value}
          </Text>
        ))}
    </Box>
  );
}
