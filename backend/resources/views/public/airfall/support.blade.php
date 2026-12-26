{{--
  Trang hỗ trợ của game AIRFALL (iPhone): Support URL trên App Store Connect của game trỏ về
  đây. Apple đòi trang này có cách liên hệ thật. Cùng quy tắc với trang privacy bên cạnh:
  không quảng cáo, không GA4, không quảng bá app Stories ($legalPage của layout).
--}}
@extends('public.layout')
@section('title', 'AIRFALL Support')
@section('description', 'Help and contact for AIRFALL, the turn-based pixel digging game for iPhone: how to play, air, stations and relics.')
@section('content')
  <h1>AIRFALL</h1>
  <p class="updated">Turn-based mining roguelite for iPhone</p>

  <p>Dig down through four biomes, one tap at a time. Every dig costs air, the deep rows hide gems
    and relics, and your haul only counts once you cash it out at a station. No ads, no in-app
    purchases, no account.</p>

  <div class="card">
    <p style="margin:0;font-size:18px">
      <a href="mailto:{{ config('app.support_email') }}?subject=AIRFALL">{{ config('app.support_email') }}</a>
    </p>
    <p class="meta" style="margin:6px 0 0">
      Questions, bugs or ideas: write in English or Vietnamese. Tell us your device and how deep
      you were, and we usually reply within two days.
    </p>
  </div>

  <h2>How to play</h2>
  <ul>
    <li>Tap a tile next to the miner to dig it. Soil takes one hit, stone takes more.</li>
    <li>Every dig costs air. When the air bar is empty the run ends and the loot you carry is lost.</li>
    <li>Reach a station to <strong>cash out</strong>, or go deeper for a bigger multiplier.</li>
    <li>Side tunnels hold a gift or a deal: more reward, for a price.</li>
    <li>From your fourth run on, pick one of two mines before you go down. Each kind has its own rule.</li>
    <li>Between runs, spend coins in camp on upgrades and wear the relics you have found.</li>
  </ul>

  <h2>Common questions</h2>
  <ul>
    <li><strong>I keep running out of air.</strong> Dig soil instead of stone, pick up air gems,
      and cash out earlier. The air tank upgrade in camp helps a lot.</li>
    <li><strong>My progress is gone.</strong> Progress is stored only on your device, so deleting
      the game or moving to a new phone starts it again.</li>
    <li><strong>Sound and music.</strong> Use the SOUND and MUSIC buttons on the camp screen.</li>
  </ul>

  <h2>Privacy</h2>
  <p>No account and no ads. From version 1.1 the game sends play statistics, which you can switch off
    with the STATS button on the camp screen. Read the
    <a href="{{ route('public.airfall.privacy') }}">AIRFALL Privacy Policy</a>.</p>
@endsection
