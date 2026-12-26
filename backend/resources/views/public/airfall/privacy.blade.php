{{--
  Chính sách quyền riêng tư của game AIRFALL (iPhone), một app khác của cùng người phát hành,
  chỉ mượn chỗ trên tunastory.com. App Store Connect của game trỏ Privacy Policy URL về trang
  này, nên đừng đổi đường dẫn. Nội dung phải khớp game (repo "airfall", docs/SO_LIEU.md): bản 1.0
  không gửi gì; từ bản 1.1 có Firebase Analytics (FirebaseAnalyticsCore, không IDFA, không IDFV,
  tắt phần quảng cáo; châu Âu hỏi trước). Không quảng cáo, không mua trong app, không server, không
  link ra ngoài. Đưa trang này lên TRƯỚC khi gửi duyệt bản 1.1.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'AIRFALL Privacy Policy')
@section('description', 'What the AIRFALL digging game for iPhone does with data: no account, no ads, progress stays on your device, play statistics you can switch off.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.airfall') }}">AIRFALL</a> ›
    Privacy Policy
  </p>

  <h1>AIRFALL Privacy Policy</h1>
  <p class="updated">Last updated: 26 December 2026</p>

  <p>This policy explains what the <strong>AIRFALL</strong> digging game for iPhone does with
    data. AIRFALL is made by Tuan Chu Duc, who also publishes {{ config('app.site_name') }}.
    In short: <strong>no account, no ads, and your saved game stays on your device.</strong> From
    version 1.1 the game also sends play statistics, so we can improve it, and you can switch that off.
    Version 1.0 sends nothing at all.</p>

  <h2>No account, no sign-up</h2>
  <p>AIRFALL does not ask you to register or log in and never asks for your name, email address
    or phone number. We run no server for the game, we do not build a profile of you and we do not
    sell data. Only Google receives the play statistics described below.</p>

  <h2>What stays on your device</h2>
  <p>To remember your progress, the game keeps a saved game on your iPhone. We never receive this
    file; a few numbers from it are part of the play statistics described below. It holds:</p>
  <ul>
    <li>your coins, camp upgrades and best results (depth, payout, streak, best haul in each kind of
      mine, number of runs)</li>
    <li>the relics you have found and which ones you wear</li>
    <li>the expedition goals you have reached, your current jobs and the mines on offer</li>
    <li>which beginner tips you have already seen</li>
    <li>whether sound and music are on or off, whether play statistics may be sent, and whether the
      game has already asked for a rating</li>
  </ul>
  <p>Uninstalling the game deletes all of it. It is not backed up to us.</p>

  <h2>Play statistics (from version 1.1)</h2>
  <p>We want to know where the game is too hard or unclear. For this it uses Google Analytics for
    Firebase, a service of Google. It sends:</p>
  <ul>
    <li><strong>What happens in the game</strong>: when a run starts and ends, how deep and how long
      it was, what ended it, what was earned, which kind of mine and which relics were picked, what
      was chosen at a station or in a side tunnel, which upgrades were bought, which jobs were
      finished, which camp panels were opened, and how smoothly the game ran.</li>
    <li><strong>How far you have come</strong>: number of runs, best depth, coins, upgrade levels, and
      how many relics and medals you have.</li>
    <li><strong>About the device</strong>: its model, system version, language, the version of the
      game, and the country or city Google works out from the IP address. Google Analytics does not
      store the IP address.</li>
    <li><strong>A random number</strong> that Firebase makes for this installation of the game, so
      that several runs can be counted as one player. It is not your name, your Apple ID or an
      advertising identifier.</li>
  </ul>
  <p>We never send your name or anything you type, and we do not use the statistics for advertising:
    the advertising features of Google Analytics are switched off.</p>
  <p>In the European Economic Area, the United Kingdom and Switzerland, and where the game cannot
    tell the country, the game asks you first, and until you agree nothing is sent. Elsewhere the statistics are on from the start. You can change
    your choice at any time with the STATS button in the camp. When you switch them off, no more
    statistics are sent and the random number is thrown away. We base the statistics on your consent
    where the game asks for it, and elsewhere on our interest in improving the game. Google Analytics
    deletes the single events after 2 months, and what belongs to the random number 14 months after
    you last played; only totals remain. Google handles the data under the
    <a href="https://policies.google.com/privacy" rel="nofollow">Google Privacy Policy</a> and may
    process it on servers outside your country.</p>

  <h2>No ads, no purchases, no tracking</h2>
  <p>AIRFALL shows no advertising, has no in-app purchases and contains no advertising,
    crash-reporting, social or login SDK. It never asks for permission to track you across apps and
    websites owned by other companies, and it does not track you. The game does not need an internet
    connection.</p>

  <h2>What the game does not use</h2>
  <p>AIRFALL does not use the camera, microphone, photos, contacts or location services. It has
    no links that lead out of the game.</p>

  <h2>Children</h2>
  <p>The game has no account, no chat, no sharing and no way to enter a name, photo or contact
    details, for children or anyone else. A parent can switch the play statistics off with the STATS
    button in the camp.</p>

  <h2>Your choices</h2>
  <ul>
    <li>Switch the play statistics off with the STATS button in the camp.</li>
    <li>Delete everything the game stores by uninstalling it.</li>
    <li>Ask us a question at
      <a href="mailto:{{ config('app.support_email') }}">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If the game ever changes what it does with data, we will update this policy before that
    version is released, and change the date at the top of this page.</p>
@endsection
