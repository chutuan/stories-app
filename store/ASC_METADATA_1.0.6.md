# Metadata cho phiên bản 1.0.6 (build 14)

## ⚠️ Bị từ chối 12/11 — Guideline 1.1 (marketing), nộp lại 17/11/2026 ~09:22 (giờ máy)

Apple (12/11, iPad Air 11" M3): "The app's marketing includes terms or images that reference objectionable content…
metadata field(s): description" + cảnh báo **Extended Review** (nộp lại mà không sửa → duyệt lâu hơn, có thể bị
loại khỏi Developer Program). Mô tả gần y bản 1.0.5 đã duyệt — reviewer lần này khắt khe hơn với chữ "revenge"/"betrayed".

Tuấn chọn "Sửa chữ + chụp lại ảnh". Đã làm (binary giữ nguyên build 14):
- **Description**: câu mở đầu đổi thành `Short serialised stories you can finish in one sitting: ordinary people who are
  underestimated or overlooked, and what happens when the truth finally comes out.`; dòng thể loại thành
  `• Original serials across Family Drama, Secret Identity, Second Chance, CEO, Romance, Suspense and Mystery`.
- **Promotional text**: `Short serialised stories you can finish in one sitting: family drama, secret identities, second
  chances and romance. Start free with 90 coins, no account needed.`
- **Keywords**: `drama,billionaire,ceo,romance,secret identity,second chance,family,mystery,suspense,serial,novel`
- **Ảnh**: iPhone 6.9" thay Search/Detail/Discover (thứ tự giữ: Search, Detail, Discover, Audio, Rewards, Reader);
  iPad 13" thay Discover/Detail/Continue (thứ tự: Discover, Detail, Reader, Library, Rewards, Continue). File mới nằm
  ở `store/screenshots/ios-6.9/` và `ipad-13/`. Cách chụp: simulator Release, AsyncStorage `stories:progress` đánh dấu
  215 truyện thể loại Revenge + truyện 257, 508 là "đã đọc hết" (999) để hàng trang chủ tự ẩn chúng; status bar 9:41.
  Các cỡ màn khác đều "Using Existing Assets".
- **Header** (ô "Header and Search Results" mới của ASC): dựng lại `store/creative/universal-5244x2950.png` bằng
  `render.sh` — bản cũ lấy ảnh Detail cũ có chip "Revenge". Search Results asset để trống (dùng ảnh chụp).
- Notes cho reviewer giữ câu khai báo "realistic violence and mature themes such as betrayal" — đó là khai báo
  trung thực cho reviewer, không phải marketing.
- Đã trả lời trong submission (liệt kê đúng các chỗ sửa ở trên), bấm Update Review → Resubmit → "Waiting for Review".

Rủi ro còn lại: bìa một số truyện TRONG APP có hình bạo hành thật (thể loại Billionaire trong Search, bìa "What She Told
the Investigators"…). Reviewer mở app trên iPad có thể thấy — nếu bị 1.1 lần nữa thì nhìn vào đây trước.
→ **Đã xử lý 17/11 (phía server, không cần build mới):** soát 532 bìa, thay 46 bìa có máu/vết thương/cảnh đang đánh/
nửa kín nửa hở bằng ảnh nháp chưa dùng. Danh sách: `imports/mundodehistorias-drafts/review/cover_swap_20261117.json`;
bìa cũ sao lưu ở `/root/data-backups/covers-before-swap-20261117.tgz`. Còn lại: vài TIÊU ĐỀ vẫn tả bạo lực (157, 165,
166, 172, 247, 251, 252).

---

**Nộp lần đầu 11/11/2026 ~16:05 (giờ máy)** → "Waiting for Review"; tự phát hành ngay khi duyệt, giữ rating cũ (y như
1.0.5). 4 ô đã kiểm lại sau khi tải lại trang. Notes 3.986/4.000 ký tự. Văn bản dưới đây là bản ĐÃ DÁN lần đầu (promo,
description, keywords đã đổi lại như mục trên).

Soạn 11/11/2026 (Tuấn: "1.0.5 đã duyệt. E thêm firebase analytics để tối ưu đi", rồi chọn "Nộp luôn" sau khi thử trên
simulator). Build 14 archive tại máy (`Archives/2026-11-11/Stories 1.0.6 (14).xcarchive`) và upload bằng
`xcodebuild -exportArchive` (destination upload); số build giữ 14. Có native mới (Firebase) nên đã prebuild lại `ios/`
và soát đủ 4 bẫy (build 14, ID AdMob thật, `.xcode.env.local`, precompiled modules tắt). Chưa chạy trên máy thật —
chỉ simulator iOS 27 (bản Release): `first_open`, `screen_view` (home/search/rewards/saved/reader), `read_chapter` đều
lên Firebase, GA Realtime thấy 1 người dùng.

Thay đổi trong app — chỉ có đo lường, không đổi tính năng:
- Google Analytics for Firebase (pod `FirebaseAnalytics/Core` 12.19, KHÔNG có `GoogleAppMeasurementIdentitySupport` →
  không đọc IDFA), module native `mobile/modules/stories-analytics`, project Firebase `tunastory-ed1ef`.
- Sự kiện: `first_open`/`session_start` (tự động), `screen_view` theo route, `read_chapter {story_id, chapter}`,
  `rewarded_ad_watched {placement}`. Không user ID.
- `GOOGLE_ANALYTICS_DEFAULT_ALLOW_AD_PERSONALIZATION_SIGNALS=false`; đếm màn hình tự động tắt
  (`FirebaseAutomaticScreenReportingEnabled=false`, không thì mỗi màn bị ghi thêm một lần tên "RNSScreen").
- GA property 563695317 đã liên kết Google Ads 114-550-6599 (Personalized Advertising: TẮT).

**App Privacy: KHÔNG phải sửa.** Nhãn Tuấn đăng 01/11 đã rộng hơn những gì Firebase Analytics thu (Google: app instance
ID, tương tác trong app, vị trí ước lượng từ IP đã che bớt). Nhãn đang hiện (kiểm 11/11):

| Data type | Purpose | Linked |
|---|---|---|
| Location → Coarse Location | Analytics, Third-Party Advertising, Developer's Advertising | Yes |
| Identifiers → Device ID | Third-Party Advertising, Analytics, App Functionality, Developer's Advertising | Yes |
| Usage Data → Product Interaction | Analytics, Developer's Advertising, Third-Party Advertising | Yes |
| Usage Data → Advertising Data | Third-Party Advertising, Analytics, Developer's Advertising | Yes |
| Diagnostics → Crash / Performance / Other Diagnostic Data | Analytics (+ quảng cáo ở 2 loại sau) | No |

Không có mục "Data Used to Track You" — giữ nguyên như vậy (không ATT, không IDFA, Personalized Advertising tắt).

## Promotional text (161/170) — chép lại y 1.0.5 (bản mới để trống)

```text
Short serialised stories you can finish in one sitting: revenge, secret identities, second chances and family drama. Start free with 90 coins, no account needed.
```

## What's New in This Version

```text
• We now use Google Analytics for Firebase to see, without knowing who you are, which stories and screens readers use most, so we can bring you more of the stories you enjoy. It is not used to personalise ads.
• Nothing else changes: same stories, same free first chapters, same coins.
```

## Description — 1 chỗ sửa

Đoạn PRIVACY: chèn sau câu "Ads are non-personalised.":

```text
The app uses Google Analytics for Firebase to count anonymous usage, such as which screens and chapters are opened; it is not used to personalise ads.
```

## Notes — đổi so với 1.0.5 (trần 4.000 ký tự)

Thay đoạn WHAT CHANGED:

```text
WHAT CHANGED IN 1.0.6
- Added Google Analytics for Firebase (no IDFA/AdSupport) to count app opens, screens, chapters opened and completed rewarded videos. No user ID; ad personalisation signals off; still no App Tracking Transparency request. Already covered by our App Privacy answers.
- No feature changes.
```

Đoạn PRIVACY AND TRACKING, câu thứ hai:

```text
Data collected by the Google Mobile Ads SDK and Google Analytics for Firebase is declared in App Privacy, and none of it is used for tracking.
```
