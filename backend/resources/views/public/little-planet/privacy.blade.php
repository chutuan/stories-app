{{--
  Chính sách quyền riêng tư của game Little Planet (iPhone, iPad), một app khác của cùng người
  phát hành, chỉ mượn chỗ trên tunastory.com. Privacy Policy URL trên App Store Connect, nút
  "Privacy" ở màn hình đầu game và thông điệp đồng ý (UMP) trong AdMob của game trỏ về trang này,
  nên đừng đổi đường dẫn. Nội dung phải khớp game (repo "little-planet", docs/phat-hanh-ios.md):
  quảng cáo thưởng AdMob không cá nhân hoá (npa=1, xếp hạng G), không xin ATT, bảng đồng ý UMP ở
  EEA/UK/CH; bán qua App Store gói "Companion Pack" và từ bản 1.1 ba thú cưng "Star Pets"; thành
  tích Game Center nếu người chơi đã đăng nhập; ảnh hành tinh (từ 1.1) chỉ rời máy khi người chơi
  bấm chia sẻ; từ bản 1.2 có Firebase Analytics (FirebaseAnalyticsCore, không IDFA, không IDFV, không
  tín hiệu quảng cáo; ở EEA/UK/CH hỏi trước, nơi khác tắt được ở màn hình đầu; sự kiện ghi ở
  docs/so-lieu.md của repo game), không crash report; save chỉ nằm trên máy.
  Thêm hay bớt SDK nào trong game thì sửa trang này trước khi phát hành bản đó.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'Little Planet Privacy Policy')
@section('description', 'What Little Planet, the cozy village builder for iPhone and iPad, does with data: no account, your villages stay on your device, play statistics you can switch off, optional non-personalised video ads.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.little-planet') }}">Little Planet</a> ›
    Privacy Policy
  </p>

  <h1>Little Planet Privacy Policy</h1>
  <p class="updated">Last updated: 26 December 2026</p>

  <p>This policy explains what <strong>Little Planet</strong>, the cozy village builder for iPhone
    and iPad, does with data. Little Planet is made by Tuan Chu Duc, who also publishes
    {{ config('app.site_name') }}. In short: there is no account with us, your villages stay on
    your device, and we never learn who you are. Data leaves the device only for Google, which
    counts for us how the game is played (from version 1.2, and only if you allow it or have not
    switched it off) and provides the optional video ads, and for Apple, when you buy something or
    use Game Center. From version 1.2 the game also fetches pictures from our website, and tells it
    nothing about you.</p>

  <h2>No account, no sign-up</h2>
  <p>Little Planet does not ask you to register or log in and never asks for your name, email
    address or phone number. We keep no data about you on a server of ours (what the game fetches
    from our website is explained below), we do not build a profile of you and we do not sell data to
    anyone.</p>

  <h2>What stays on your device</h2>
  <p>To remember your game, Little Planet stores the following only on your device. It is never
    sent to us:</p>
  <ul>
    <li>your villages, up to five of them: the villagers and their names, buildings, animals, food
      and materials, the ideas they have learned, the age they have reached and the name you gave
      the planet</li>
    <li>what you have discovered and achieved in the game, and which achievements were already
      reported to Game Center</li>
    <li>which purchases you own, so that the game knows without asking every time</li>
    <li>the last picture you took of your planet (from version 1.1); a new picture replaces it</li>
    <li>your settings: music, sound and speed, how far the guide has taught you, whether you were
      already asked for a rating, and whether play statistics may be sent</li>
    <li>from version 1.2, a few counts for the play statistics below: how long the game was played
      on this device, and how many buildings and ideas you have chosen</li>
  </ul>
  <p>The game also looks at the language and region set on your device, to choose its language and
    names that suit your villagers. That happens on the device too.</p>
  <p>Uninstalling the game deletes all of it from the device, and we cannot restore it. If you back
    up your device with iCloud or a computer, your own backup may contain the game's files; we have
    no access to it. Purchases are recorded by Apple, so after reinstalling you can get them back
    with Restore Purchases in the game.</p>

  <h2>Play statistics</h2>
  <p>From version 1.2 the game can tell us how it is played, so that we can see where it is too hard,
    unclear or slow and improve it. For this it uses Google Analytics for Firebase, a service of
    Google that works for us. It sends:</p>
  <ul>
    <li><strong>What happens in the game</strong>: such as starting or leaving a village, which
      building or idea was chosen or could not be paid for yet, which goal and age were reached,
      whether the village ran out of food, which panels were opened, and whether a star, a short
      game or a purchase was used.</li>
    <li><strong>How long and how smoothly it runs</strong>: seconds of play and frames per
      second.</li>
    <li><strong>About the device</strong>: its model, the version of iOS and of the game, its
      language, and the country or city Google works out from the IP address. Google Analytics does
      not store the IP address.</li>
    <li><strong>A random number</strong> that Firebase makes for this installation of the game, so
      that it can count how many people come back. It is not your advertising identifier and says
      nothing about who you are. After you uninstall the game it is no longer used.</li>
  </ul>
  <p>It never sends your name, the names of your villages, planets or villagers, anything you typed,
    or your pictures. We do not use the statistics for advertising, and the advertising features of
    Google Analytics are switched off. Google's ad library, described below, is part of the same
    game: when it loads a video it can read this random number, and it tells the statistics that an
    ad was shown. The ads stay non-personalised.</p>
  <p>In the European Economic Area, the United Kingdom and Switzerland, and where the game cannot
    tell the country, nothing is sent before you say yes: the game asks you once, and until then
    everything stays on the device. Elsewhere the statistics are on from the start. You can change
    your answer at any time with "Send play data" on the title screen. When you switch it off,
    no more statistics are sent and the random number is thrown away. We base the statistics on your
    consent where the game asks for it, and elsewhere on our interest in improving the game. Google
    Analytics deletes the single events after 14 months at the latest; only totals remain.</p>

  <h2>Advertising</h2>
  <p>Now and then a star falls on the planet. You can watch a short video ad to make a wish with
    it, or simply leave it. Ads only ever start when you tap the button that says so; they never
    interrupt your play. These ads are served by Google AdMob. The Google Mobile Ads SDK runs
    inside the game and sends data directly to Google so that Google can serve and measure ads,
    prevent fraud and analyse how its SDK performs. It starts once your village has come far enough
    for stars to fall, and prepares a video in advance, so Google receives this data from then on,
    even if you leave the stars alone. When you own the Companion Pack, the game does not start it.
    According to Google, the data is:</p>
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
    you can change your answer at any time: open your village, go back to the title screen with the
    gear button, tap the star button and then Privacy. (Before version 1.1 the star button appears
    once the first star has fallen.)</p>

  <h2>In-app purchases</h2>
  <p>The game offers a few optional purchases, each bought once. The <strong>Companion Pack</strong>
    lets you make a wish on every falling star without watching an ad. From version 1.1 there are
    also three <strong>Star Pets</strong> that help carry goods: Cloud Bunny, Star Foxling and Jade
    Dragon. They are sold by Apple through the App Store: Apple handles the payment, and we never
    see your payment details or your Apple Account. The game only learns which of them you own.
    Every age, idea and planet can be reached without buying anything.</p>

  <h2>Game Center</h2>
  <p>If you are signed in to Game Center on your device, the game reports the achievements you reach
    to it. Game Center is a service of Apple, which shows them with your Game Center profile
    according to your own Game Center settings. To remember what it has already reported, the game
    keeps a short code made from your Game Center player ID on the device; it is not sent to us or
    to anyone else. If you are not signed in, nothing is reported and the game plays just the
    same.</p>

  <h2>Pictures of your planet</h2>
  <p>From version 1.1 you can take a picture of your planet. It shows only the game. It stays on
    your device until you tap Share: then the share sheet of your device opens and you choose where
    the picture goes, together with a line of text that has the name of your planet and a link to
    the game on the App Store. If you choose to save it to Photos, your device may ask for permission
    to add pictures. The game can never look at the photos you have.</p>

  <h2>Pictures of later ages</h2>
  <p>To keep the app small, version 1.2 and later bring only the pictures of the first two ages. Those
    of the later ages, about 18 MB in all, are fetched from our website, tunastory.com, while you
    play. The game asks for these files and sends nothing about you or your village. As with every
    download, our web host and Cloudflare, which delivers our website, see the IP address of your
    device; we do not connect it with your game or use it to recognise you. The files are kept on your
    device, and without a network you can go on playing the ages you already have.</p>

  <h2>Ratings</h2>
  <p>When things are going well in your village, the game may ask Apple to show its rating window.
    What you answer goes to Apple; the game does not learn whether or how you rated it.</p>

  <h2>What the game does not use</h2>
  <p>Before version 1.2 Little Planet had no statistics at all. It sends no crash reports, and does
    not use the camera, microphone, contacts or location services. It has no chat. The only web link in
    the game leads to this policy.</p>

  <h2>Who else receives data</h2>
  <p>Besides the download of pictures described above, only Google and Apple: Google for play statistics and advertising as described above, under the
    <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>, and
    Apple for purchases, Game Center and ratings, under the
    <a href="https://www.apple.com/legal/privacy/" rel="noopener">Apple Privacy Policy</a>. We
    share data with no one else and never sell it.</p>

  <h2>Children</h2>
  <p>Little Planet is a calm village game, but it is not designed for or directed at children under
    13, and we do not knowingly collect personal information from them. Ads are requested with a
    content rating suitable for all ages and are never personalised.</p>

  <h2>Your choices</h2>
  <ul>
    <li>Switch the play statistics off with "Send play data" on the title screen.</li>
    <li>Delete everything the game stores by uninstalling it; uninstalling also stops all
      statistics and ad data.</li>
    <li>The game never asks for tracking permission, so your advertising identifier is never
      available to it.</li>
    <li>Sign out of Game Center in the settings of your device to stop reporting achievements.</li>
    <li>Ask us a question, or ask us to delete data, at
      <a href="mailto:{{ config('app.support_email') }}?subject=Little%20Planet">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If the game ever changes what it does with data, we will update this policy before that
    version is released, and change the date at the top of this page.</p>
@endsection
