const fs = require('node:fs');
const path = require('node:path');
const {withAndroidManifest, withDangerousMod} = require('expo/config-plugins');

function installLaunchResources(projectRoot, androidRoot) {
  const res = path.join(androidRoot,'app/src/main/res');
  const assets = path.join(projectRoot,'assets/launch');
  const write = (folder,name,contents) => {
    fs.mkdirSync(path.join(res,folder),{recursive:true});
    fs.writeFileSync(path.join(res,folder,name),contents);
  };
  for (const asset of ['bubble_launch.webp','bubble_launch_icon.png']) {
    write('drawable-nodpi',asset,fs.readFileSync(path.join(assets,asset)));
  }
  write('drawable','bubble_launch_window.xml','<bitmap xmlns:android="http://schemas.android.com/apk/res/android" android:src="@drawable/bubble_launch" android:gravity="fill"/>');
  for (const folder of ['values','values-v31']) {
    const system = folder === 'values-v31' ? '<item name="android:windowSplashScreenBackground">#f1f9fa</item><item name="android:windowSplashScreenAnimatedIcon">@drawable/bubble_launch_icon</item>' : '';
    write(folder,'bubble_launch_theme.xml','<resources><style name="BubbleLaunchTheme" parent="AppTheme"><item name="android:windowBackground">@drawable/bubble_launch_window</item><item name="android:windowLightStatusBar">true</item>'+system+'</style></resources>');
  }
}

module.exports = config => {
  config = withAndroidManifest(config, mod => {
    const activity = mod.modResults.manifest.application[0].activity.find(a => a.$['android:name'] === '.MainActivity');
    activity.$['android:theme'] = '@style/BubbleLaunchTheme';
    return mod;
  });
  return withDangerousMod(config,['android',mod => {
    installLaunchResources(mod.modRequest.projectRoot,mod.modRequest.platformProjectRoot);
    return mod;
  }]);
};
module.exports.installLaunchResources = installLaunchResources;
