const fs = require('node:fs');
const path = require('node:path');

const {withGradleProperties} = require('expo/config-plugins');

module.exports = ({config}) => withGradleProperties({
  ...config,
  icon: './assets/launch/bubble_launch_icon.png',
  plugins: [...(config.plugins || []), './withBubbleLaunch'],
  android: {
    ...config.android,
    permissions: [...(config.android.permissions || []), 'android.permission.RECORD_AUDIO'],
    ...(fs.existsSync(path.join(__dirname, 'google-services.json'))
      ? {googleServicesFile: './google-services.json'} : {}),
  },
}, config => {
  config.modResults = config.modResults.filter(item => item.key !== 'android.minSdkVersion');
  config.modResults.push({type: 'property', key: 'android.minSdkVersion', value: '26'});
  return config;
});
