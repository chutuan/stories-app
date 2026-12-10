{{--
  Trang hỗ trợ của game Little Planet (iPhone, iPad): Support URL trên App Store Connect của game
  trỏ về đây. Apple đòi trang này có cách liên hệ thật. Cùng quy tắc với trang privacy bên cạnh:
  không quảng cáo, không GA4, không quảng bá app Stories ($legalPage của layout).
--}}
@extends('public.layout')
@section('title', 'Little Planet Support')
@section('description', 'Help and contact for Little Planet, the cozy village builder for iPhone and iPad: from a campfire in the Stone Age to a castle in the Middle Ages.')
@section('content')
  <h1>Little Planet</h1>
  <p class="updated">Cozy village builder for iPhone and iPad</p>

  <p>Three friends, one campfire and a planet small enough to walk around. Gather berries, cut
    wood, learn new ideas around the fire and grow your village from the Stone Age through the
    Farming Age and the Ancient Age to the Middle Ages. Free to play, plays offline, no account.</p>

  <div class="card">
    <p style="margin:0;font-size:18px">
      <a href="mailto:{{ config('app.support_email') }}?subject=Little%20Planet">{{ config('app.support_email') }}</a>
    </p>
    <p class="meta" style="margin:6px 0 0">
      Questions, bugs or ideas: write in English or Vietnamese. Tell us your device and which age
      your village is in, and we usually reply within two days.
    </p>
  </div>

  <h2>How to play</h2>
  <ul>
    <li>Follow the pointing hand at first. Tap an empty spot of ground to build there.</li>
    <li>Your people work by day and gather at the fire at night. Keep enough food for the night.</li>
    <li>Tales by the fire bring knowledge. Spend it on new ideas in the tree; learning enough of
      them opens the next age.</li>
    <li>Look around the planet for curiosities: some bring food, knowledge or a new friend.</li>
  </ul>

  <h2>Common questions</h2>
  <ul>
    <li><strong>My people are hungry.</strong> Build or upgrade a place that makes food before
      night falls. Wolves take food where it is dark, so keep a fire nearby.</li>
    <li><strong>My village is gone.</strong> The village is stored only on your device, so deleting
      the game or moving to a new device starts it again.</li>
    <li><strong>I bought the Companion Pack on another device.</strong> Open the Companion Pack
      panel and tap Restore.</li>
    <li><strong>Language.</strong> The game is in English and Vietnamese and follows your device's
      language. On iPhone you can choose another one in Settings › Little Planet › Language.</li>
  </ul>

  <h2>Privacy</h2>
  <p>No account, and ads only when you choose to watch one. Read the
    <a href="{{ route('public.little-planet.privacy') }}">Little Planet Privacy Policy</a>.</p>
@endsection
