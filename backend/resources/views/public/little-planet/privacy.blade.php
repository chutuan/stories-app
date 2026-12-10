{{--
  Chính sách quyền riêng tư của game Little Planet (iPhone, iPad), một app khác của cùng người
  phát hành, chỉ mượn chỗ trên tunastory.com. Privacy Policy URL trên App Store Connect, nút
  "Privacy" ở màn hình đầu game và thông điệp đồng ý (UMP) trong AdMob của game trỏ về trang này,
  nên đừng đổi đường dẫn. Nội dung phải khớp game (repo "Surival", docs/phat-hanh-ios.md):
  quảng cáo thưởng AdMob không cá nhân hoá (npa=1, xếp hạng G), không xin ATT, bảng đồng ý UMP ở
  EEA/UK/CH; gói mua một lần "Companion Pack" qua App Store; không analytics, không crash report,
  không Game Center; save chỉ nằm trên máy. Thêm hay bớt SDK nào trong game thì sửa trang này
  trước khi phát hành bản đó.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'Little Planet Privacy Policy')
@section('description', 'What Little Planet, the cozy village builder for iPhone and iPad, does with data: no account, your village stays on your device, optional non-personalised video ads.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.little-planet') }}">Little Planet</a> ›
    Privacy Policy
  </p>

  <h1>Little Planet Privacy Policy</h1>
  <p class="updated">Last updated: 10 December 2026</p>

  <p>This policy explains what <strong>Little Planet</strong>, the cozy village builder for iPhone
    and iPad, does with data. Little Planet is made by Tuan Chu Duc, who also publishes
    {{ config('app.site_name') }}. In short: there is no account, your village stays on your
    device, and the only data that leaves it goes to Google, when the game shows a video ad that
    you chose to watch.</p>

  <h2>No account, no sign-up</h2>
  <p>Little Planet does not ask you to register or log in and never asks for your name, email
    address or phone number. We run no server for the game, we do not build a profile of you and
    we do not sell data to anyone.</p>

  <h2>What stays on your device</h2>
  <p>To remember your game, Little Planet stores the following only on your device. It is never
    sent to us:</p>
  <ul>
    <li>your village: its people, buildings, food, wood and bronze, the ideas it has learned and
      the age it has reached</li>
    <li>whether you own the Companion Pack, so that the game knows without asking every time</li>
    <li>your settings: music and sound, and how far the guide has taught you</li>
  </ul>
  <p>Uninstalling the game deletes all of it, and we cannot restore it. Purchases are recorded by
    Apple, so after reinstalling you can get the Companion Pack back with Restore in the game.</p>

  <h2>Advertising</h2>
  <p>Now and then a star falls on the planet. You can watch a short video ad to make a wish with
    it, or simply leave it. Ads only ever start when you tap the button that says so; they never
    interrupt your play. These ads are served by Google AdMob. The Google Mobile Ads SDK runs
    inside the game and sends data directly to Google so that Google can serve and measure ads,
    prevent fraud and analyse how its SDK performs. According to Google, that data is:</p>
  <ul>
    <li><strong>Device identifiers</strong>: an identifier scoped to the app or to the developer.
      The game never asks for tracking permission, so your advertising identifier is not
      available to it.</li>
    <li><strong>Approximate location</strong>: estimated by Google from your IP address, at the
      level of a country or city. The game never asks for or reads your precise location.</li>
    <li><strong>Advertising data</strong>: which ads were shown, and whether they were watched or
      tapped.</li>
    <li><strong>Product interaction</strong>: such as app launches and taps on ads.</li>
    <li><strong>Diagnostics</strong>: crash logs, performance data and other technical data about
      how the ad SDK is running.</li>
  </ul>
  <p>We do not receive or store any of it; we only see Google's aggregated reports of ad earnings.
    Google's practices are described in
    <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">How Google uses
    information from sites or apps that use our services</a>.</p>
  <p>Every ad is requested in <strong>non-personalised</strong> mode and with a content rating
    suitable for all ages. We do not track you across other apps or websites, so the game never
    asks for App Tracking Transparency permission. In the European Economic Area, the United
    Kingdom and Switzerland, Google's consent form appears before any ad, as the law requires, and
    you can change your answer later with the Privacy button in the Companion Pack panel.</p>

  <h2>In-app purchase</h2>
  <p>The game offers one optional purchase, the <strong>Companion Pack</strong>: bought once, it
    lets you make a wish on every falling star without watching an ad. It is sold by Apple through
    the App Store: Apple handles the payment, and we never see your payment details or your Apple
    Account. The game only learns whether you own the pack. Everything in the game can be reached
    without buying anything.</p>

  <h2>What the game does not use</h2>
  <p>Little Planet has no statistics or analytics of its own, sends no crash reports, and does not
    use Game Center, the camera, microphone, photos, contacts or location services. It has no chat
    and shares nothing with other players. The only link that leads out of the game is this
    policy.</p>

  <h2>Who else receives data</h2>
  <p>Only Google and Apple: Google for advertising as described above, under the
    <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>, and
    Apple for the purchase, under the
    <a href="https://www.apple.com/legal/privacy/" rel="noopener">Apple Privacy Policy</a>. We
    share data with no one else and never sell it.</p>

  <h2>Children</h2>
  <p>Little Planet is a gentle game suitable for all ages, but it is not designed for or directed
    at children under 13, and we do not knowingly collect personal information from them. Ads are
    requested with a content rating suitable for all ages and are never personalised.</p>

  <h2>Your choices</h2>
  <ul>
    <li>Delete everything the game stores by uninstalling it; uninstalling also stops all ad
      data.</li>
    <li>The game never asks for tracking permission, so your advertising identifier is never
      available to it.</li>
    <li>Ask us a question, or ask us to delete data, at
      <a href="mailto:{{ config('app.support_email') }}?subject=Little%20Planet">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If the game ever changes what it does with data, we will update this policy before that
    version is released, and change the date at the top of this page.</p>
@endsection
