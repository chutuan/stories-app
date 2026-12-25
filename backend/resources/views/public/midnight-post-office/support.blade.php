{{--
  Trang hỗ trợ của game Midnight Post Office (iPhone + Android): Support URL trên App Store
  Connect và địa chỉ liên hệ trên Google Play trỏ về đây; nút "Contact Us" trong Cài đặt của game
  cũng mở trang này. Apple đòi trang này có cách liên hệ thật. Cùng quy tắc với trang privacy bên
  cạnh: không quảng cáo, không GA4, không quảng bá app Stories ($legalPage của layout).
--}}
@extends('public.layout')
@section('title', 'Midnight Post Office Support')
@section('description', 'Help and contact for Midnight Post Office, the cozy merge game for iPhone and Android: how to play, energy, progress, purchases and privacy.')
@section('content')
  <h1>Midnight Post Office</h1>
  <p class="updated">A cozy merge game with magical letters, for iPhone and Android</p>

  <p>Every night, a little post office at the edge of town opens its doors. Merge parcels,
    letters and keepsakes to fill your neighbours' orders, restore the post office room by room,
    and read the letters that come back from far beyond the moon.</p>

  <div class="card">
    <p style="margin:0;font-size:18px">
      <a href="mailto:{{ config('app.support_email') }}?subject=Midnight%20Post%20Office">{{ config('app.support_email') }}</a>
    </p>
    <p class="meta" style="margin:6px 0 0">
      Questions, bugs or ideas: write in English or Vietnamese. Tell us your phone model and what
      you were doing in the game, and we usually reply within two days.
    </p>
  </div>

  <h2>How to play</h2>
  <ul>
    <li>Tap the mail bag and the other generators to make items. Each tap uses one energy.</li>
    <li>Drag two identical items together to merge them into the next one.</li>
    <li>Deliver what the customers ask for to earn stars, then spend stars to restore the post
      office and unlock the next part of the story.</li>
  </ul>

  <h2>Common questions</h2>
  <ul>
    <li><strong>I ran out of energy.</strong> Energy refills by itself, one point every two minutes,
      even while the game is closed. Journal goals, level-ups and gifts also give energy.</li>
    <li><strong>The text is too small.</strong> Open Settings (the gear at the top right) and turn
      on Larger Text. Gentle Motion calms the sparkles and moving portraits.</li>
    <li><strong>My purchase is missing.</strong> Open Settings and tap Restore Purchases, signed in
      with the same Apple Account or Google Account you bought it with.</li>
    <li><strong>My progress is gone.</strong> Progress is stored on your phone. From version 1.5,
      an iPhone or iPad signed in to iCloud also keeps a copy there: install the game on the new
      device with the same Apple Account and it finds your post office. You can check this under
      Save to iCloud in the game's Settings. Without that copy, deleting the game starts it again.</li>
    <li><strong>Sound and music.</strong> Settings has separate volumes for music and sound
      effects.</li>
  </ul>

  <h2>Privacy</h2>
  <p>No account, and your progress stays on your phone and in your own iCloud. Read the
    <a href="{{ route('public.midnight-post-office.privacy') }}">Midnight Post Office Privacy Policy</a>.</p>
@endsection
