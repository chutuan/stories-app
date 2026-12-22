<?php

return [
    'sushi_prefix' => env('SUSHI_CONVEYOR_PREFIX', ''),

    /*
    |--------------------------------------------------------------------------
    | Application Name
    |--------------------------------------------------------------------------
    |
    | This value is the name of your application, which will be used when the
    | framework needs to place the application's name in a notification or
    | other UI elements where an application name needs to be displayed.
    |
    */

    'name' => env('APP_NAME', 'Laravel'),

    /*
    |--------------------------------------------------------------------------
    | Application Environment
    |--------------------------------------------------------------------------
    |
    | This value determines the "environment" your application is currently
    | running in. This may determine how you prefer to configure various
    | services the application utilizes. Set this in your ".env" file.
    |
    */

    'env' => env('APP_ENV', 'production'),

    /*
    |--------------------------------------------------------------------------
    | Application Debug Mode
    |--------------------------------------------------------------------------
    |
    | When your application is in debug mode, detailed error messages with
    | stack traces will be shown on every error that occurs within your
    | application. If disabled, a simple generic error page is shown.
    |
    */

    'debug' => (bool) env('APP_DEBUG', false),

    /*
    |--------------------------------------------------------------------------
    | Application URL
    |--------------------------------------------------------------------------
    |
    | This URL is used by the console to properly generate URLs when using
    | the Artisan command line tool. You should set this to the root of
    | the application so that it's available within Artisan commands.
    |
    */

    'url' => env('APP_URL', 'http://localhost'),

    /*
    |--------------------------------------------------------------------------
    | Application Timezone
    |--------------------------------------------------------------------------
    |
    | Here you may specify the default timezone for your application, which
    | will be used by the PHP date and date-time functions. The timezone
    | is set to "UTC" by default as it is suitable for most use cases.
    |
    */

    'timezone' => 'UTC',

    /*
    | Email hỗ trợ hiển thị trên trang công khai (privacy/terms). Store yêu cầu
    | phải có kênh liên hệ thật.
    */
    /*
     | Địa chỉ liên hệ CÔNG KHAI trên site và trong hồ sơ gửi Apple/Google.
     |
     | KHÔNG dùng support@tunastory.com nữa: tên miền không có bản ghi MX nên mọi
     | thư gửi tới đó bật lại. Google Publisher Policies cấm "khai gian thông tin
     | website", mà một địa chỉ liên hệ không nhận được thư rơi đúng vào đó — và
     | Apple cũng dùng địa chỉ này để liên hệ khi xét duyệt.
     */
    'support_email' => env('SUPPORT_EMAIL', 'chutuan020693@gmail.com'),

    /*
     | Ai đứng tên xuất bản site — hiện trên trang /contact.
     |
     | Người soát AdSense và người đọc gửi khiếu nại đều hỏi cùng một câu: đứng sau
     | trang này là ai. Tên để mặc định 'Stories'; PHẦN ĐỊA ĐIỂM BỎ TRỐNG THÌ KHỐI
     | ĐÓ KHÔNG IN RA — thà thiếu một dòng còn hơn khai một địa chỉ không đúng, vì
     | khai gian thông tin website là lỗi chính sách nặng hơn hẳn việc không khai.
     */
    'publisher_name' => env('PUBLISHER_NAME', 'Stories'),

    'publisher_location' => env('PUBLISHER_LOCATION'),

    /*
     | Người biên tập — TÊN THẬT của người duyệt đăng, in ở byline mọi truyện/chương
     | ("Edited by …"), trên trang /editor và trong JSON-LD (author: Person).
     |
     | Thay cho bút danh và chữ "Tuan" trong cột `author`: truyện soạn với công cụ AI,
     | nên người ký tên phải là người có thật, chịu trách nhiệm về nội dung. Đổi tên ở
     | đây là đổi trên toàn site; đường dẫn /editor không đổi theo.
     */
    'editor_name' => env('EDITOR_NAME', 'Tuan Chu'),

    /*
     | Bút danh in dưới tựa truyện TRONG APP (cột `author`, API trả về `author`). Thay cho
     | chữ "Tuan" từ 08/11/2026 (Tuấn muốn tên kiểu Mỹ cho độc giả Mỹ). Tên bịa, cố ý không
     | trùng người nổi tiếng có thật nào.
     |
     | Web KHÔNG in cột này: byline web là `editor_name` ở trên. StoryIngestor điền tên này
     | cho truyện mới không khai tác giả, hoặc còn khai "Tuan" (gói cũ trong kho chờ đăng).
     | Đổi ở đây chỉ áp cho truyện nạp SAU đó; truyện đã có trong DB phải UPDATE cột `author`.
     */
    'pen_name' => env('PEN_NAME', 'Ethan Caldwell'),

    /*
     | Tên của WEBSITE — đuôi mọi <title>, og:site_name, RSS, tên WebSite/Organization trong
     | JSON-LD. Đổi từ "Stories" sang "TunaStory" ngày 06/11/2026 (Tuấn quyết): Google không
     | chịu hiện "Stories" làm tên site vì quá chung chung, cứ hiện tên miền thay. Khớp với tên
     | miền và Page Facebook @tunastorycom. App trên App Store VẪN tên "Stories" — chỗ nào nói
     | về app thì giữ "Stories".
     */
    'site_name' => env('SITE_NAME', 'TunaStory'),

    /*
    | Publisher ID của AdMob (dạng pub-XXXXXXXXXXXXXXXX), dùng để phục vụ
    | /app-ads.txt. Để trống -> route trả 404.
    */
    'admob_publisher_id' => env('ADMOB_PUBLISHER_ID'),

    /*
     | Ad unit AdSense cho website. Bỏ trống thì các ô quảng cáo trong bài KHÔNG
     | được in ra (xem resources/views/public/partials/ad.blade.php) — chỉ riêng
     | thẻ script trong layout vẫn đủ để chạy Auto ads.
     |
     | Lấy giá trị ở AdSense -> Quảng cáo -> Theo đơn vị quảng cáo -> mã data-ad-slot.
     */
    'adsense_slot_article' => env('ADSENSE_SLOT_ARTICLE'),

    /*
     | Google Analytics 4 cho WEBSITE (không phải app — app không có SDK phân tích
     | nào, và lời khai gửi Apple dựa vào điều đó).
     |
     | Bỏ trống thì thẻ gtag KHÔNG được in ra: máy dev không nên bơm dữ liệu giả
     | vào báo cáo, và mọi lần chạy test cũng không được tính thành phiên truy cập.
     */
    'ga_measurement_id' => env('GA_MEASUREMENT_ID'),

    /*
    | App iOS trên App Store. ID công khai, không phải bí mật. Route /app chuyển tới
    | trang App Store của ID này; mã QR ở chân trang trỏ tới /app chứ không trỏ thẳng
    | App Store, để đổi đích (link khác, thêm Android) không phải in lại mã.
    */
    'ios_app_id' => env('IOS_APP_ID', '6810302346'),

    /*
    | Provider token của tài khoản App Store Connect (số trong link chiến dịch do
    | App Analytics > Campaigns sinh ra, tham số `pt`). Không bí mật. Có thì /app?src=
    | thành link chiến dịch để đếm lượt tải theo trang nhúng; để trống thì bỏ qua src.
    */
    'ios_provider_token' => env('IOS_PROVIDER_TOKEN'),

    /*
    | App Android trên Google Play. Tên gói công khai, không phải bí mật.
    |
    | android_public: CÔNG TẮC cho mọi lời mời tải bản Android (hộp mời trên site, script
    | nhúng /embed/app-prompt.js, nhánh Android của /app). Để false tới khi app lên
    | production: trong lúc chỉ có kênh thử nghiệm kín, trang Play trả 404 cho người ngoài
    | (kiểm 09/11/2026), mời người đọc bấm vào đó là đưa họ tới trang lỗi. Google duyệt
    | production rồi thì đặt ANDROID_APP_PUBLIC=true trong .env và chạy config:cache.
    */
    'android_package' => env('ANDROID_PACKAGE', 'com.chutuan.stories'),
    'android_public' => (bool) env('ANDROID_APP_PUBLIC', false),

    /*
    | Ngày cập nhật văn bản pháp lý, hiện trên trang Privacy và Terms.
    */
    'legal_updated' => env('LEGAL_UPDATED', '11 November 2026'),

    /*
    |--------------------------------------------------------------------------
    | Application Locale Configuration
    |--------------------------------------------------------------------------
    |
    | The application locale determines the default locale that will be used
    | by Laravel's translation / localization methods. This option can be
    | set to any locale for which you plan to have translation strings.
    |
    */

    'locale' => env('APP_LOCALE', 'en'),

    'fallback_locale' => env('APP_FALLBACK_LOCALE', 'en'),

    'faker_locale' => env('APP_FAKER_LOCALE', 'en_US'),

    /*
    |--------------------------------------------------------------------------
    | Encryption Key
    |--------------------------------------------------------------------------
    |
    | This key is utilized by Laravel's encryption services and should be set
    | to a random, 32 character string to ensure that all encrypted values
    | are secure. You should do this prior to deploying the application.
    |
    */

    'cipher' => 'AES-256-CBC',

    'key' => env('APP_KEY'),

    'previous_keys' => [
        ...array_filter(
            explode(',', (string) env('APP_PREVIOUS_KEYS', ''))
        ),
    ],

    /*
    |--------------------------------------------------------------------------
    | Maintenance Mode Driver
    |--------------------------------------------------------------------------
    |
    | These configuration options determine the driver used to determine and
    | manage Laravel's "maintenance mode" status. The "cache" driver will
    | allow maintenance mode to be controlled across multiple machines.
    |
    | Supported drivers: "file", "cache"
    |
    */

    'maintenance' => [
        'driver' => env('APP_MAINTENANCE_DRIVER', 'file'),
        'store' => env('APP_MAINTENANCE_STORE', 'database'),
    ],

];
