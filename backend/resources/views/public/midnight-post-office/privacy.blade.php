{{--
  Chính sách quyền riêng tư của game Midnight Post Office (iPhone + Android), một app khác của
  cùng người phát hành, chỉ mượn chỗ trên tunastory.com. Privacy Policy URL trên App Store
  Connect, Google Play Console và thông điệp đồng ý (UMP) trong AdMob của game trỏ về trang này,
  nên đừng đổi đường dẫn. Nội dung phải khớp game (repo "Game relax", docs/phat-hanh-1-0.md):
  quảng cáo thưởng AdMob không cá nhân hoá, không xin ATT, bảng đồng ý UMP ở EEA/UK/CH; mua trong
  app qua App Store / Google Play; Google Analytics for Firebase + Crashlytics (danh sách sự kiện
  khớp scripts/ui/stats.gd và các chỗ gọi stats.event/once/daily/best); Game Center trên iPhone
  từ bản 1.1 (thành tích + 3 bảng xếp hạng); save chỉ nằm trên máy. Thêm hay bớt SDK nào trong game thì sửa trang này trước khi phát hành bản đó.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'Midnight Post Office Privacy Policy')
@section('description', 'What the Midnight Post Office cozy merge game for iPhone and Android does with data: no account, progress stays on your phone, optional non-personalised video ads.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.midnight-post-office') }}">Midnight Post Office</a> ›
    Privacy Policy
  </p>

  <h1>Midnight Post Office Privacy Policy</h1>
  <p class="updated">Last updated: 25 December 2026</p>

  <p>This policy explains what <strong>Midnight Post Office</strong>, the cozy merge game for
    iPhone and Android, does with data. Midnight Post Office is made by Tuan Chu Duc, who also
    publishes {{ config('app.site_name') }}. In short: there is no account, your progress stays on
    your phone, and the only data that leaves it goes to Google, to show the optional video ads,
    to count how the game is played and to report crashes.</p>

  <h2>No account, no sign-up</h2>
  <p>Midnight Post Office does not ask you to register or log in and never asks for your name,
    email address or phone number. We run no server for the game, we do not build a profile of you
    and we do not sell data to anyone.</p>

  <h2>What stays on your phone</h2>
  <p>To remember your progress, the game stores the following on your phone. It is never sent to
    us:</p>
  <ul>
    <li>your board, energy, stars and the rooms you have restored</li>
    <li>the letters, postcards, stamps and keepsakes you have collected, your friendships with the
      customers and the choices you made in their stories</li>
    <li>your journal goals, postmaster level and the days you have played</li>
    <li>the items you have bought in the game, so that each purchase is added only once</li>
    <li>your settings: music and sound volume, vibration, gentle motion and larger text</li>
  </ul>
  <p>Uninstalling the game deletes all of it from your phone. Unless iCloud Save (below) kept a copy,
    it is gone, and we cannot restore it. Purchases are recorded by
    Apple or Google, so after reinstalling you can get them back with Restore Purchases in the
    game's Settings.</p>

  <h2>iCloud Save</h2>
  <p>From version 1.5, on an iPhone or iPad signed in to iCloud, the game can keep a copy of that
    progress in your own iCloud, so that your post office follows you to a new device. The copy
    holds the same things as the list above except your settings, plus the time it was saved, the
    version of the game and a random number that tells your devices apart. It is stored by Apple
    under your Apple Account and the <a href="https://www.apple.com/legal/privacy/" rel="noopener">Apple
    Privacy Policy</a>; we cannot see it. You can turn this off with Save to iCloud in the game's
    Settings. The game then stops updating the copy, and the last one stays in your iCloud.</p>

  <h2>Advertising</h2>
  <p>You can choose to watch a short video ad for a cup of tea (extra energy) and a few other
    small gifts. Ads only ever start when you tap a button that says so; they never interrupt your
    play. These ads are served by Google AdMob. The Google Mobile Ads SDK runs inside the game and
    sends data directly to Google so that Google can serve and measure ads, prevent fraud and
    analyse how its SDK performs. According to Google, that data is:</p>
  <ul>
    <li><strong>Device identifiers</strong>: an identifier scoped to the app or to the developer.
      The game never asks for tracking permission, so on iPhone your advertising identifier is not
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
    Kingdom and Switzerland, Google's consent form appears before any ad, as the law requires.</p>

  <h2>Game statistics and crash reports</h2>
  <p>To learn which parts of the game players enjoy and where they get stuck, the game uses Google
    Analytics for Firebase. It records events such as starting the game, the first steps of the
    tutorial (the first tap, merge, envelope, deliveries, restorations, letter and reply read),
    playing on a second day,
    finishing a restoration or a night route, reaching a new chapter or level, running out of
    energy, opening the Puzzle Trail or clearing one of its levels, finishing the Nightly Journal,
    answering the notification question, being asked for a rating or opening the rating page,
    opening or sharing a postcard (not what is on it or who it goes to), watching an ad or making a
    purchase, together with basic device
    information (phone model, system version, language, country estimated from the IP address) and
    a random ID for this installation. It is not linked to your name or to any account, it is not
    used for advertising and it is not combined with data from other apps.</p>
  <p>If the game crashes, Firebase Crashlytics sends a crash report: what the game was doing, the
    phone model and system version, and the same kind of random installation ID. We use it only to
    fix bugs.</p>
  <p>Firebase is run by Google under the
    <a href="https://firebase.google.com/support/privacy" rel="noopener">Firebase privacy and
    security terms</a>. We see these statistics only as totals and charts, never as a list of
    people.</p>

  <h2>Game Center</h2>
  <p>On iPhone, if you are signed in to Apple's Game Center, the game reports your achievements and
    three leaderboard scores (the furthest Puzzle Trail level, Puzzle Trail stars and your
    Postmaster level) to Game Center. Depending on your Game Center settings, your Game Center
    nickname and these scores can be seen by other players. Game Center is run by Apple under the
    <a href="https://www.apple.com/legal/privacy/" rel="noopener">Apple Privacy Policy</a>; the game
    does not read your friends list or your contacts. You can sign out of Game Center, or change who
    sees your profile, in your iPhone's Settings.</p>

  <h2>Postcards you share</h2>
  <p>You can turn your own post office into a picture postcard. The picture is made on your phone
    and shows only the room, a line of text and the name of the game. It leaves the game only when
    you tap Share and pick where it goes in your phone's own share menu, and we never receive it or
    learn who you sent it to. If you choose to save it, your phone asks for permission to add a
    picture to your photo library; the game cannot see the photos you already have.</p>

  <h2>In-app purchases</h2>
  <p>The game offers optional purchases, such as baskets of tea for extra energy and the
    Postmaster's Club. They are sold by Apple through the App Store or by Google through Google
    Play: Apple or Google handles the payment, and we never see your payment details, your Apple
    Account or your Google Account. The game only learns which items you own. Everything in the
    story can be reached without buying anything.</p>

  <h2>What the game does not use</h2>
  <p>Midnight Post Office does not use the camera, microphone, contacts or location services, it
    never reads your photos, and it has no chat. Apart from the Game Center scores described above
    and the postcards you choose to send, nothing is shared with other people. The only links that
    lead out of the game are this policy, the support page and the App Store rating page, in
    Settings.</p>

  <h2>Who else receives data</h2>
  <p>Only Google and Apple: Google for advertising, statistics and crash reports as described
    above, under the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy
    Policy</a>; Apple or Google for purchases; and Apple for Game Center and iCloud Save, under
    their own privacy policies. We share data with no one else and never sell it.</p>

  <h2>Children</h2>
  <p>Midnight Post Office is a gentle game suitable for all ages, but it is not designed for or
    directed at children under 13, and we do not knowingly collect personal information from them.
    Ads are requested with a content rating suitable for all ages and are never personalised.</p>

  <h2>Your choices</h2>
  <ul>
    <li>Delete everything the game stores by uninstalling it; uninstalling also stops all ad,
      statistics and crash data.</li>
    <li>On iPhone the game never asks for tracking permission, so your advertising identifier is
      never available to it. On Android you can reset or delete your advertising ID in your phone's
      settings (Google › Ads).</li>
    <li>Ask us a question, or ask us to delete data, at
      <a href="mailto:{{ config('app.support_email') }}?subject=Midnight%20Post%20Office">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If the game ever changes what it does with data, we will update this policy before that
    version is released, and change the date at the top of this page.</p>
@endsection
