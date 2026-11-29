const fs = require('node:fs');
const path = require('node:path');

module.exports = ({config}) => ({
  ...config,
  android: {
    ...config.android,
    permissions: [...(config.android.permissions || []), 'android.permission.RECORD_AUDIO'],
    ...(fs.existsSync(path.join(__dirname, 'google-services.json'))
      ? {googleServicesFile: './google-services.json'} : {}),
  },
});
