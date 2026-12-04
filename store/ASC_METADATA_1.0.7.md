# 1.0.7 — tối ưu trang Store (ASO) + lời mời đánh giá trong app

Soạn 04/12/2026. Tuấn: "E tối ưu ở trên apple store và ch play để nhiều người tải app hơn đi" → chọn làm cả bản 1.0.7.

## Hiện trạng lúc soạn (để sau này so)

- iOS, 30 ngày (03/11–02/12): 291 lượt tải lần đầu. Nguồn: App Referrer (Google Ads) 182, **App Store Search 40**,
  Web 21, Browse 7. Ấn tượng 11,4K, xem trang 1,67K, tỉ lệ chuyển đổi 3,4%.
- **0 đánh giá** trên cả App Store lẫn Google Play: app chưa từng hỏi người đọc.
- Thứ hạng (iTunes Search API, US): "billionaire novels" hạng 2, "secret billionaire" 36, "free short stories" 89,
  "short stories" 107. Không lọt top 200 với stories, novels, romance novels/stories/books, love stories, web novel, audio stories.
- Play: "billionaire novels" hạng 3, "billionaire romance" 7. App mới lên Store 25/11, 28 ngày mới có 3 lượt tải.
- Kho truyện thật (600 truyện): Drama 394, Family Drama 367, Revenge 230, Mystery 119, Healing 111, Crime 106,
  Suspense 95, Romance 80, Secret Identity 79, Second Chance 67, CEO 42, Billionaire 34. → Từ khoá theo đúng nội dung:
  family drama là chính, romance/billionaire là nhánh.

## Thay đổi trong app

- Lời mời đánh giá của hệ thống (expo-store-review: SKStoreReviewController / Play In-App Review), `src/lib/review-prompt.ts`.
  Hỏi khi cuộn tới dòng "End of Chapter" của chương cuối một truyện (đã đọc ≥3 chương), hoặc khi đã đọc ≥8 chương.
  Mỗi máy tối đa 3 lần, cách nhau ≥90 ngày. KHÔNG gắn vào năm khuôn mặt chấm chương (Play cấm hỏi ý kiến trước hộp đánh giá).
  Sự kiện Analytics `review_prompt {reason}`.
- Android: `android.hardware.screen.portrait` khai `required=false` (plugin `with-optional-portrait`) — hết bị
  "kiểm tra nhanh" của Play chặn.

## App Store (iOS)

Tên giữ nguyên (thương hiệu + Google Ads đang chạy theo tên này; "billionaire novels" đang hạng 2):

```text
Stories: Billionaire Novels
```

Subtitle (28/30) — cũ "Hidden wealth, short chapters" gần như không có từ người ta tìm:

```text
Family Drama & Romance Books
```

Keywords (100/100). Không lặp từ đã có ở tên/subtitle (Apple tự ghép chéo các ô: romance + stories, love + stories,
short + stories, free + novels, audio + books…). KHÔNG dùng revenge/betray (1.0.6 bị 1.1 vì hai chữ này):

```text
love,short,free,audio,mystery,ceo,secret,second,chance,suspense,read,husband,wife,identity,tales,web
```

Promotional text (167/170, đổi được bất cứ lúc nào, không cần duyệt):

```text
New stories every day: family drama, hidden billionaires, second chances and gripping mysteries. Short chapters, the first one always free, and many you can listen to.
```

Description — chỉ thay đoạn mở đầu và dòng thể loại; phần còn lại y 1.0.6 (đã duyệt):

```text
New short stories every day: family drama, hidden billionaires, second chances, secret identities and mysteries you can finish in one sitting. Ordinary people who are underestimated or overlooked, and what happens when the truth finally comes out.
```

```text
• Original serials across Family Drama, Romance, Billionaire & CEO, Secret Identity, Second Chance, Mystery and Suspense
```

What's New:

```text
• Enjoying the stories? Once in a while the app may now ask you to rate it. It takes one tap and helps other readers find us.
• Small fixes and improvements.
```

Notes cho reviewer — thay đoạn WHAT CHANGED (ô Notes tối đa 4.000 ký tự; bản cũ đã sát trần nên viết gọn, cả ô 3.982):

```text
WHAT CHANGED IN 1.0.7
- Added the standard system rating prompt (SKStoreReviewController): at most 3 times per device, at least 90 days apart, only at the end of a story's final chapter, or of a chapter after several read. No custom pre-prompt; nothing is offered for a rating.
- No other feature changes.
```

Ảnh iPhone: 5 ảnh có chữ ở `store/creative/screens/out/iphone/` (1320x2868, dựng bằng
`store/creative/screens/render.sh` từ `slides.tsv`; ảnh chụp mới của màn đọc/audio ở `screens/raw/`). Từ 12/2026
ASC chỉ còn bắt buộc "iPhone with Dynamic Island (medium display)" (6.1"/6.3"), mục đó "Using Existing Assets" =
thu nhỏ từ ảnh "large display" (6.9"); ảnh nằm ở Media Manager (link "View All Sizes in Media Manager"). iPad giữ ảnh cũ.

Đã làm 04/12/2026: tạo version 1.0.7, điền description/keywords/What's New/Notes, subtitle (App Information),
thay 6 ảnh 6.9" cũ bằng 5 ảnh mới (ảnh cũ vẫn trong Asset Library), upload build 1.0.7 (15).

## Google Play

Tên giữ nguyên `Stories: Billionaire Novels`.

Mô tả ngắn (79/80):

```text
Family drama, billionaire romance & mystery stories. First chapter always free.
```

Mô tả đầy đủ: xem `store/PLAY_LISTING.md` (bản 04/12/2026). Play đọc cả mô tả dài để xếp hạng tìm kiếm nên mô tả có
các cụm người ta hay tìm (family drama stories, billionaire romance, CEO romance novels, second chance, secret identity,
mystery and suspense, short stories, audio stories), mỗi cụm một lần, không nhồi.

Ảnh điện thoại: 5 ảnh 1080x1920 ở `store/creative/screens/out/play/`.
