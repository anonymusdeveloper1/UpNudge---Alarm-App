const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withAlarmLockScreen(config) {
    return withAndroidManifest(config, async (config) => {
        const androidManifest = config.modResults;
        const mainApplication = androidManifest.manifest.application[0];
        const mainActivity = mainApplication.activity.find(
            (a) => a.$['android:name'] === '.MainActivity'
        );

        if (mainActivity) {
            mainActivity.$['android:showOnLockScreen'] = 'true';
            mainActivity.$['android:showWhenLocked'] = 'true';
            mainActivity.$['android:turnScreenOn'] = 'true';
        }

        return config;
    });
};
