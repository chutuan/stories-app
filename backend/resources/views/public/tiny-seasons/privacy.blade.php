{{--
  Chính sách quyền riêng tư của game Tiny Seasons (iPhone/iPad), một app khác của cùng
  người phát hành, chỉ mượn chỗ trên tunastory.com. App Store Connect của Tiny Seasons
  trỏ Privacy Policy URL về trang này. Nội dung phải khớp khai báo App Privacy của game
  (repo Tiny Seasons, store/APP_STORE.md): Google Mobile Ads SDK và, từ bản 1.5, Google Analytics
  cho Firebase thu dữ liệu, không gắn danh tính, không tracking. Đổi game mà đổi dữ liệu thì sửa cả hai nơi.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'Tiny Seasons Privacy Policy')
@section('description', 'What the Tiny Seasons puzzle game for iPhone and iPad does with data: what Google\'s ad SDK needs for the optional video ads, and play statistics you can turn off.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.tiny-seasons') }}">Tiny Seasons</a> ›
    Privacy Policy
  </p>

  <h1>Tiny Seasons Privacy Policy</h1>
  <p class="updated">Last updated: 24 December 2026 (version 1.5)</p>

  <p>This policy explains what the <strong>Tiny Seasons</strong> puzzle game for iPhone and iPad
    does with data. Tiny Seasons is made by Tuan Chu Duc, who also publishes {{ config('app.site_name') }}.
    The game never learns who you are. Two things leave your device: what Google's advertising SDK
    sends to Google to show the optional video ads and, where it is on, statistics about how the
    levels are played, which help us make them better and which you can turn off.</p>

  <h2>No account, no sign-up</h2>
  <p>Tiny Seasons does not ask you to register or log in and never asks for your name, email
    address or phone number. We run no server for the game, we do not build a profile of you and
    we do not sell data to anyone.</p>

  <h2>What stays on your device and in your iCloud</h2>
  <p>The game stores the following on your phone or tablet. It is never sent to us:</p>
  <ul>
    <li>which levels, daily puzzles and challenges you have solved and the stars you earned</li>
    <li>how many hints you have left</li>
    <li>your star wallet, the outfits you have bought for your sprout and the one it is wearing,
      your garden and the stickers in your album</li>
    <li>the transaction IDs of packs you bought, so that each pack is added only once</li>
    <li>a random ID for this installation, so that your devices can tell their hints and stars
      apart</li>
    <li>your sound, music, daily reminder and play statistics settings, and when you last opened the game, so the sprout on
      the title screen can greet you (these stay on the device)</li>
    <li>if you add the game's home screen widget: how many daily puzzles you have solved, which of
      the last seven days you solved and the season you are playing, kept on the device for the widget only</li>
  </ul>
  <p>If you are signed in to iCloud and iCloud is on for Tiny Seasons, the game also keeps a copy
    of that progress in your own iCloud storage (Apple's iCloud key-value storage), so that it
    follows you to your other iPhones and iPads and comes back after you reinstall the game. That
    copy is stored by Apple in your iCloud account under Apple's privacy policy; we have no access
    to it and never see it. You can turn it off in the Settings app (your name, then iCloud), and
    you can remove it by deleting the game's data from your iCloud storage there. Without iCloud,
    uninstalling the game deletes all of it and it cannot be restored.</p>

  <h2>Advertising</h2>
  <p>When you run out of hints you can choose to watch a short video ad to get two more, or five
    stars in the outfit shop. These ads
    are served by Google AdMob. Google's Mobile Ads SDK runs inside the game and sends data directly
    to Google so that Google can serve and measure ads, prevent fraud and analyse how its SDK
    performs. According to Google, that data is:</p>
  <ul>
    <li><strong>Device identifiers</strong> — an identifier scoped to the app or to the developer.
      The game never asks for tracking permission, so on iOS your advertising identifier is not
      available to it.</li>
    <li><strong>Approximate location</strong> — estimated by Google from your IP address, at the
      level of a country or city. The game never asks for or reads your precise location.</li>
    <li><strong>Advertising data</strong> — which ads were shown, and whether they were watched or
      tapped.</li>
    <li><strong>Product interaction</strong> — such as app launches and taps on ads.</li>
    <li><strong>Diagnostics</strong> — crash logs, performance data and other technical data about
      how the ad SDK is running.</li>
  </ul>
  <p>All of this happens inside Google's SDK. We do not receive or store any of it; we only see
    Google's aggregated reports of ad earnings. Google's practices are described in
    <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">How Google uses
    information from sites or apps that use our services</a>.</p>
  <p>Every ad is requested in <strong>non-personalised</strong> mode and with a content rating
    suitable for all ages. We do not track you across other apps or websites, so the game never
    asks for App Tracking Transparency permission. Watching an ad is always your choice: ads never
    interrupt a level, and every level can be solved without hints.</p>
  <p>In the European Economic Area, the United Kingdom and Switzerland, Google's consent form
    appears the first time you open the game, as the law requires. Deleting and reinstalling the
    game shows it again, so you can change your choice.</p>

  <h2>Play statistics</h2>
  <p>Since version 1.5 the game uses Google Analytics for Firebase to count how it is played, so that
    we can see which levels are too hard and where new players get stuck. It sends to Google:</p>
  <ul>
    <li><strong>What happens in the game</strong> — a level opened, solved or left, with its number,
      the stars, the moves, undos, restarts and hints, and the seconds it took; the first tap and the
      first card of the first level; the button tapped on the title screen; the daily puzzle opened; a
      video watched for a reward; the share button tapped; Apple's rating panel asked for; and whether
      you allowed the daily reminder.</li>
    <li><strong>What Google Analytics adds by itself</strong> — a random identifier of this
      installation, first opens, sessions and time spent, the game's version, the device model, the iOS
      version and language, a rough location (country or city) estimated from the IP address, and that
      an in-app purchase was made.</li>
  </ul>
  <p>It never includes your name, contact details, Game Center or Apple Account, photos or precise
    location. It is not used for advertising: the advertising signals of Google Analytics are always
    switched off, your advertising identifier is not available to it, and we do not combine it with
    anything that could tell who you are.</p>
  <p>The statistics are off in the European Economic Area, the United Kingdom and Switzerland.
    Everywhere else you can turn them off at any time: Settings on the title screen, “i”,
    “Share play statistics”. We see them as reports in Google Analytics; Google processes the data for
    us under the
    <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a> and deletes
    the detailed records at most 14 months after you last played.</p>

  <h2>In-app purchases</h2>
  <p>The game offers optional packs of hints and stars. They are sold by Apple through the App
    Store: Apple handles the payment, and we never see your payment details or your Apple Account.
    The game keeps only each purchase's transaction ID on your device, so that a pack is never added
    twice. Every level can be solved without buying anything.</p>

  <h2>Game Center</h2>
  <p>If you are signed in to Game Center on your iPhone or iPad, the game reports each sticker you
    earn in its album to Apple's Game Center as an achievement, so that you and your Game Center
    friends can see it. It also reports two scores to the game's Game Center leaderboards: how many
    daily puzzles you have solved and how many stars you have collected on the map. Other Game
    Center players can see these scores with your Game Center nickname. Game Center is run by Apple
    under Apple's privacy policy. The game does not store your Game Center name or ID, and we never
    receive them. You can sign out of Game Center in the Settings app (Game Center).</p>

  <h2>Daily puzzle reminders</h2>
  <p>Once the daily puzzle is open, the game can remind you at 7 pm when that day's puzzle is still
    waiting. iOS asks your permission first. The reminders are scheduled on your device only; nothing
    about them is sent to us or to anyone else. Turn them off with the bell in the game's settings
    or in the Settings app (Notifications).</p>

  <h2>What the game does not use</h2>
  <p>Apart from the Google Mobile Ads SDK and Google Analytics for Firebase described above and Apple's
    own Game Center, Tiny Seasons contains no crash-reporting, social, login or other third-party SDK, and it does not use the camera,
    microphone, contacts or location services. It never reads your photos.</p>
  <p>After a level, from a challenge (to dare a friend), or from your four-season garden, you can share
    a postcard through the iOS share sheet. The picture is made on your device and goes only where you
    choose to send it. If you pick “Save Image”, iOS asks your permission first so the game can add that
    picture to your photos. A challenge's postcard comes with a link to that challenge on tunastory.com:
    the game reads only the challenge's number from it, and opened in a browser it is an ordinary visit
    to this site.</p>

  <h2>Who else receives data</h2>
  <p>Only Google, for advertising and play statistics as described above, under the
    <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>.
    If you use iCloud, Apple keeps the copy of your progress in your own iCloud account; we cannot
    read it. If you use Game Center, Apple receives the achievements you earn and your two
    leaderboard scores. We share data with no one else and never sell it.</p>

  <h2>Children</h2>
  <p>Tiny Seasons is a puzzle game suitable for all ages, but it is not designed for or directed
    at children under 13, and we do not knowingly collect personal information from them. Ads are
    requested with a content rating suitable for all ages and are never personalised.</p>

  <h2>Your choices</h2>
  <ul>
    <li>Delete everything the game stores by uninstalling it (and, if you use iCloud, by deleting
      the game's data from your iCloud storage in the Settings app); uninstalling also stops all ad
      and play statistics collection.</li>
    <li>Turn the play statistics off in the game: Settings on the title screen, “i”,
      “Share play statistics”.</li>
    <li>On iOS the game never asks for tracking permission, so your advertising identifier is never
      available to it.</li>
    <li>Ask us a question, or ask us to delete data, at
      <a href="mailto:{{ config('app.support_email') }}">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If this policy changes we will update the date at the top of this page.</p>
@endsection
