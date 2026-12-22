const { withAppBuildGradle, withMainActivity, withProjectBuildGradle } = require('expo/config-plugins');

// EAS sinh lại android/ mỗi lần build. Áp các thay đổi vào template SDK 57.
module.exports = function withAndroidRelease(config) {
  // Kotlin 2.3 (Google Ads) cần R8 >= 8.13.19. RN 0.86 mặc định dùng AGP 8.12.
  config = withProjectBuildGradle(config, (cfg) => {
    cfg.modResults.contents = cfg.modResults.contents.replace(
      /classpath\((['"])com\.android\.tools\.build:gradle\1\)/,
      "classpath('com.android.tools.build:gradle:8.13.2')",
    );
    return cfg;
  });

  config = withMainActivity(config, (cfg) => {
    const activity = cfg.modResults;
    // Phải chờ splash chuyển sang AppTheme.NoActionBar rồi mới tạo decor view.
    const onCreate = /super\.onCreate\(null\)/;
    if (activity.language !== 'kt' || !onCreate.test(activity.contents)) {
      throw new Error('Check the Android MainActivity template before enabling edge-to-edge.');
    }
    activity.contents = activity.contents
      .replace(/^import androidx\.activity\.enableEdgeToEdge\r?\n/m, '')
      .replace(/^[ \t]*enableEdgeToEdge\(\)\r?\n/m, '')
      .replace(/^package .+$/m, '$&\nimport androidx.activity.enableEdgeToEdge')
      .replace(onCreate, '$&\n    enableEdgeToEdge()');
    return cfg;
  });

  return withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = cfg.modResults.contents.replace(
      /(['"])proguard-android\.txt\1/g,
      "'proguard-android-optimize.txt'",
    );
    return cfg;
  });
};
