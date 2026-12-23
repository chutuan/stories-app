{{--
  Chính sách quyền riêng tư của app Stranger Find (iPhone), một app khác của cùng người phát hành,
  chỉ mượn chỗ trên tunastory.com. Privacy Policy URL trên App Store Connect
  và màn Hồ sơ của app trỏ về trang này, nên đừng đổi đường dẫn. Nội dung phải
  khớp app (repo "Stranger Find"): đăng nhập Apple chỉ xin tên; vị trí làm tròn lưới ~200 m, chỉ giữ
  bản mới nhất, ẩn sau 24 giờ, xoá khi tắt "Show me"; khách xem không lưu vị trí; tối đa 6 ảnh, mã hoá
  lại 1080 × 1350 (bản cũ 512 px vuông), mất hết EXIF/GPS, ảnh đầu tiên cũng là ảnh đại diện 512 px; mọi
  ảnh được OpenAI Moderation kiểm tra trước khi lưu, app xin phép trước và không đồng ý thì không thêm được
  ảnh (Hồ sơ › Photos), OpenAI chỉ nhận đúng ảnh sẽ lưu; thích ảnh: chỉ chủ ảnh thấy ai thích, không đếm
  công khai, push tối đa 1 lần/ngày/người (tắt ở Hồ sơ › Notifications › Likes), chặn hay xoá ảnh thì mất
  lượt thích; trả lời ảnh bằng tin nhắn riêng; tin nhắn lưu trên server (không mã hoá đầu-cuối); push qua APNs;
  banner AdMob không cá nhân hoá, không ATT, không bảng đồng ý UMP (gỡ 23/12/2026), EEA/UK/CH chỉ nhận limited ads; xoá tài khoản xoá ngay mọi thứ (báo cáo
  mình gửi thì giữ, bỏ tên). Thêm SDK hay đổi cách lưu dữ liệu thì sửa trang này trước khi phát hành.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'Stranger Find Privacy Policy')
@section('description', 'What Stranger Find, the iPhone app for meeting people nearby, does with your data: approximate location only, chats stored to deliver them, non-personalised ads, delete everything in the app.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.stranger-find') }}">Stranger Find</a> ›
    Privacy Policy
  </p>

  <h1>Stranger Find Privacy Policy</h1>
  <p class="updated">Last updated: 23 December 2026</p>

  <p>This policy explains what <strong>Stranger Find</strong>, the iPhone app for meeting people
    nearby, does with data. Stranger Find is made by Tuan Chu Duc, who also publishes
    {{ config('app.site_name') }}. In short: other people only ever see your name, bio, photos and an
    approximate distance, never your location; we keep only what the app needs to work; ads are
    never personalised; and you can delete everything from inside the app.</p>

  <h2>Looking around without an account</h2>
  <p>You can open the Nearby list without signing in. To sort people by distance, the app sends your
    current position to our server with each request. The server uses it to work out distances and
    then forgets it: the position of someone who is not signed in is never stored.</p>

  <h2>Your account</h2>
  <p>To chat you sign in with Apple. Apple gives us an identifier that is unique to you and to this
    app; we ask Apple only for your name, which we suggest as your display name and you can change.
    We never ask for your email address or phone number. When you create your account you confirm
    that you are 18 or older and accept the <a href="{{ route('public.stranger-find.terms') }}#community-rules">Community
    Rules</a>; we record when you did.</p>

  <h2>Your profile</h2>
  <p>Your profile is your display name, an optional short bio and up to six photos. The first photo is
    also your round profile picture. People who see you in Nearby, and people you chat with, can see
    them. When you add a photo, the app crops it to the frame you choose, and our server decodes it
    and saves a new picture of at most 1080 × 1350 pixels, plus a 512 × 512 copy of your first photo
    for your profile picture. Saved pictures contain no metadata at all, so they never reveal where or
    when a photo was taken. You can replace, reorder or remove your photos at any time.</p>

  <h2>Photo checks</h2>
  <p>To keep explicit content out of the app, every profile photo is checked automatically by
    <strong>OpenAI's moderation service</strong> before it is saved. Before you choose a photo, the
    app asks for your permission; adding a photo needs it. You can withdraw it at any time in
    Profile › Photos: you then cannot add a new photo, and your current photos stay until you
    remove them.</p>
  <p>Our server sends OpenAI only the picture it is about to save, without your name, your account
    or any other data, and OpenAI answers whether it shows nudity, graphic violence or self-harm. A photo
    that fails the check, or that cannot be checked at that moment, is not saved. According to
    OpenAI, data sent to its API is not used to train its models, and its moderation service does
    not keep what it checks. Photos added with older versions of the app, which did not ask for this
    permission, are never sent to OpenAI.</p>

  <h2>Likes</h2>
  <p>When you are signed in you can like other people's photos. Only the person whose photo you
    liked sees it: your name and profile picture appear in their Chats tab, without your distance.
    There are no public like counts. They also get a notification, at most once a day for the same
    person, unless they turn it off in Profile › Notifications › Likes. You can unlike a photo at
    any time. Likes are deleted when the photo is removed, when either of you blocks the other, and
    when either of you deletes their account.</p>

  <h2>Location</h2>
  <p>The app asks for your location only while you are using it, never in the background. If you
    turn on <em>Show me to people nearby</em>:</p>
  <ul>
    <li>we store your latest position, rounded to a grid of about 200 metres, and replace it each
      time you open the list, so there is no history of where you have been;</li>
    <li>other people see only a rounded distance, such as “1.2 km”, never coordinates or a map;</li>
    <li>if you do not open the app for 24 hours you stop appearing in other people's lists;</li>
    <li>turning the switch off deletes your stored position at once.</li>
  </ul>
  <p>If you leave the switch off, your position is used only to sort your own list and is not
    stored, as for people who are not signed in.</p>

  <h2>Messages</h2>
  <p>Chats are sent over an encrypted connection and stored on our server so that they reach the
    other person's phone, also when they are offline. They are not end-to-end encrypted. We do not
    read, analyse or sell your conversations; we only look at a message when someone reports it.
    A conversation is kept until you or the other person deletes their account. When you reply to
    someone's photo, your message shows that photo next to your text; if the photo is removed later,
    the message keeps its text.</p>

  <h2>Blocking and reports</h2>
  <p>When you block someone we store that, so you stop seeing each other and they cannot message you.
    When you report someone we store the reason, any details you add and, if you reported a message
    or a photo, that message or photo, so that we can review it and act on it. Reports are kept as long as we need them to
    keep the app safe. If you delete your account, reports you sent are kept without your identity.</p>

  <h2>Notifications</h2>
  <p>If you allow notifications, your iPhone gives the app a device token from
    Apple Push Notification service, which we store with your account. When someone messages you, our server
    sends Apple a notification for that token containing the sender's name, the start of the message
    and your number of unread messages, and Apple delivers it to your phone. When someone likes your
    photos, the notification contains only their name. The token is deleted
    when you sign out or delete your account, and you can turn notifications off at any time in your
    iPhone's Settings.</p>

  <h2>Advertising</h2>
  <p>A small banner ad is shown at the top of the app. These ads are served by Google AdMob. The
    Google Mobile Ads SDK runs inside the app and sends data directly to Google so that Google can
    serve and measure ads, prevent fraud and analyse how its SDK performs. According to Google, that
    data is:</p>
  <ul>
    <li><strong>Device identifiers</strong>: an identifier scoped to the app or to the developer.
      The app never asks for tracking permission, so your advertising identifier is not available
      to it.</li>
    <li><strong>Approximate location</strong>: estimated by Google from your IP address, at the
      level of a country or city. The app never gives Google your location.</li>
    <li><strong>Advertising data</strong>: which ads were shown and whether they were tapped.</li>
    <li><strong>Product interaction</strong>: such as app launches and taps on ads.</li>
    <li><strong>Diagnostics</strong>: crash logs, performance data and other technical data about
      how the ad SDK is running.</li>
  </ul>
  <p>Google never receives your profile, your messages or the people you talk to. We do not receive
    or store any of the data above; we only see Google's aggregated reports of ad earnings. Google's
    practices are described in
    <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">How Google uses
    information from sites or apps that use our services</a>.</p>
  <p>Every ad is requested in <strong>non-personalised</strong> mode. We do not track you across
    other apps or websites, so the app never asks for App Tracking Transparency permission. In the
    European Economic Area, the United Kingdom and Switzerland, Google serves only
    <a href="https://support.google.com/admob/answer/10105530" rel="noopener">limited ads</a>, which
    are not personalised.</p>

  <h2>Server logs and abuse protection</h2>
  <p>Like any online service, our server and its hosting provider record technical logs, such as the
    time of a request, the address it came from and any errors, to keep the service secure and fix
    problems. They are kept only for a short time. To stop automated abuse, the server also counts
    recent requests per account or per IP address in memory; those counts are not stored.</p>

  <h2>What the app does not use</h2>
  <p>Stranger Find has no analytics or crash-reporting SDK and does not use your contacts, camera or
    microphone. When you choose a photo, iPhone's photo picker gives the app only the photo
    you pick, not your photo library. We do not sell data, build advertising profiles or share your
    data with data brokers.</p>

  <h2>Who else receives data</h2>
  <ul>
    <li><strong>Other people in the app</strong> see your profile and an approximate distance if you
      are visible, and the messages you send them.</li>
    <li><strong>Apple</strong> handles Sign in with Apple and delivers notifications, under the
      <a href="https://www.apple.com/legal/privacy/" rel="noopener">Apple Privacy Policy</a>.</li>
    <li><strong>OpenAI</strong> checks the photos you add, with your permission, as described in
      Photo checks, under its <a href="https://openai.com/enterprise-privacy/" rel="noopener">API data
      commitments</a>.</li>
    <li><strong>Google</strong> serves the ads as described above, under the
      <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>.</li>
    <li><strong>Our hosting provider</strong> runs the server and database for us and may not use
      the data for anything else.</li>
  </ul>
  <p>We share data with no one else, except when the law requires it.</p>

  <h2>Age</h2>
  <p>Stranger Find is only for people aged 18 or older. We do not knowingly allow anyone younger to
    use it; if you believe someone is under 18, report them in the app or write to us and we will
    remove the account.</p>

  <h2>Deleting your data</h2>
  <ul>
    <li><strong>Delete account</strong> in Profile deletes, immediately and permanently, your
      profile, photos, the likes you gave and received, stored position, conversations and messages
      (for both people in each chat), your block list and your notification tokens.</li>
    <li>Turning off <em>Show me to people nearby</em> deletes your stored position.</li>
    <li>Removing a photo deletes it, and its likes, from our server.</li>
    <li>You can also ask us a question, ask for a copy of your data or ask us to delete it at
      <a href="mailto:{{ config('app.support_email') }}?subject=Stranger%20Find%20privacy">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If the app ever changes what it does with data, we will update this policy before that version
    is released, and change the date at the top of this page.</p>
@endsection
