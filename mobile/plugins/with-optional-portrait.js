// @ts-check
/**
 * Khai `android.hardware.screen.portrait` là KHÔNG bắt buộc.
 *
 * `orientation: 'portrait'` khiến Android tự suy ra app đòi màn hình dọc (uses-feature ngầm định,
 * required=true). Google Play coi đó là hạn chế phạm vi cung cấp: vòng "kiểm tra nhanh" ở Tổng quan
 * xuất bản chặn bản 10 (1.0.6) ngày 21/11/2026, phải bấm "Vẫn tiếp tục" mới gửi được, và máy chỉ có
 * màn ngang (Chromebook/Android XR/TV kiểu cũ) không cài được. App vẫn khoá dọc như cũ — dòng này
 * chỉ nói "không có màn dọc vẫn cài được".
 */
const { withAndroidManifest } = require('expo/config-plugins');

const FEATURE = 'android.hardware.screen.portrait';

/** @type {import('expo/config-plugins').ConfigPlugin} */
module.exports = function withOptionalPortrait(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    const features = (manifest['uses-feature'] ??= []);
    const existing = features.find((f) => f.$['android:name'] === FEATURE);
    if (existing) existing.$['android:required'] = 'false';
    else features.push({ $: { 'android:name': FEATURE, 'android:required': 'false' } });
    return cfg;
  });
};
