{{--
  Trang hỗ trợ của game Tiny Seasons (iPhone/iPad): Support URL trên App Store Connect của
  game trỏ về đây. Apple đòi trang này có cách liên hệ thật. Cùng quy tắc với trang privacy
  bên cạnh: không quảng cáo, không GA4, không quảng bá app Stories ($legalPage của layout).
  Trang này cũng là nơi người ta tìm tới khi tra "Tiny Seasons" trên Google, nên có nút App Store,
  thanh "Mở/Tải" của Safari và ảnh chia sẻ cho chính game này (id 6836199833, không phải app
  Stories; anh Tuấn muốn nhiều người tải game, 04/12/2026). Ảnh og.jpg cắt từ ảnh đầu trang App
  Store của game (`store/creative/header.png` trong repo Tiny Seasons).
--}}
@extends('public.layout')
@section('title', 'Tiny Seasons: Cozy Weather Puzzle Game')
@section('description', 'Tiny Seasons is a cozy puzzle game for iPhone and iPad: change the weather to guide little seeds across floating islands. 178 levels, a new puzzle every day and challenges to send to friends. Help and contact.')
@section('og_image', asset('images/tiny-seasons/og.jpg'))
@section('og_image_alt', 'Tiny Seasons: little seeds on a floating island with the rain, sun, frost and wind friends')
@push('meta')
<meta name="apple-itunes-app" content="app-id=6836199833">
@endpush
@section('content')
  <h1>Tiny Seasons</h1>
  <p class="updated">Cozy weather garden puzzles for iPhone and iPad</p>

  <a href="https://apps.apple.com/app/id6836199833">
    <img src="{{ asset('images/tiny-seasons/og.jpg') }}" width="1200" height="630"
      alt="Little seeds on a floating island with the rain, sun, frost and wind friends"
      style="display:block;width:100%;height:auto;border-radius:16px;margin:8px 0 16px">
  </a>

  <p>Change the weather to guide little seeds across floating islands and make them bloom.
    178 handcrafted levels, a new puzzle every day, no timers, no account.</p>

  <p>
    <a href="https://apps.apple.com/app/id6836199833" style="display:inline-block">
      <img src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
        alt="Download on the App Store" width="180" height="60" style="display:block">
    </a>
  </p>

  <div class="card">
    <p style="margin:0;font-size:18px">
      <a href="mailto:{{ config('app.support_email') }}?subject=Tiny%20Seasons">{{ config('app.support_email') }}</a>
    </p>
    <p class="meta" style="margin:6px 0 0">
      Questions, bugs or ideas: write in English or Vietnamese. Tell us your device and the level
      number, and we usually reply within two days.
    </p>
  </div>

  <h2>How to play</h2>
  <ul>
    <li><strong>Wind</strong> moves every loose seed one tile north, east, south or west.</li>
    <li><strong>Rain</strong> turns a seed resting on soil into a bud.</li>
    <li><strong>Sun</strong> makes every bud bloom, and melts the ice.</li>
    <li><strong>Frost</strong> freezes the lake so seeds can walk across it.</li>
    <li><strong>Mushrooms</strong> grow tall in the rain and block the way, then shrink in the sun.</li>
    <li><strong>Lily pads</strong> drift one tile with each gust, carrying any seed sitting on them.</li>
    <li><strong>Wind whorls</strong> spin a seed standing on them and blow it one tile against the wind.</li>
  </ul>
  <p>Bloom a flower on every glowing soil tile, using exactly the weather cards you are given. Each
    new weather card or obstacle is shown with a small animation the first time you meet it, and
    the first six levels light up the right card for you.</p>

  <h2>Common questions</h2>
  <ul>
    <li><strong>I'm stuck.</strong> Tap the light bulb for the next correct card. Undo and restart
      are unlimited, and every level can be solved without hints.</li>
    <li><strong>I ran out of hints.</strong> Tap the light bulb and watch a short video for two
      more. Ads are optional and never interrupt a level.</li>
    <li><strong>Daily puzzle.</strong> After the first 20 levels, a new puzzle opens every day, the
      same for everyone, and Sundays bring a harder one. Missing a day costs nothing, and a puzzle
      from the past week still counts when you solve it.</li>
    <li><strong>Challenges.</strong> After the first 8 levels, the puzzle-piece button on the title
      screen opens twelve numbered puzzles. The paper-plane button sends one to a friend as a postcard
      with a link that opens the same challenge in their game.</li>
    <li><strong>My progress is gone.</strong> Progress is kept on your device and, with iCloud on,
      follows you to your other iPhones and iPads and comes back after you reinstall the game.
      Without iCloud, deleting the game starts it again.</li>
    <li><strong>Sound, music or reminders.</strong> Turn them off with the gear on the title screen.</li>
  </ul>

  <h2>Privacy</h2>
  <p>No account and no tracking. From version 1.5 the game counts how its levels are played, and you can turn that off. Read the
    <a href="{{ route('public.tiny-seasons.privacy') }}">Tiny Seasons Privacy Policy</a>.</p>
@endsection
