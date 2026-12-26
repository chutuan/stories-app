{{--
  Trang hỗ trợ của game Little Planet (iPhone, iPad): Support URL trên App Store Connect của game
  trỏ về đây. Apple đòi trang này có cách liên hệ thật. Cùng quy tắc với trang privacy bên cạnh:
  không quảng cáo, không GA4, không quảng bá app Stories ($legalPage của layout).
--}}
@extends('public.layout')
@section('title', 'Little Planet Support')
@section('description', 'Help and contact for Little Planet, the cozy village builder for iPhone and iPad: from a campfire in the Stone Age to the electric light of the Modern Age.')
@section('content')
  <h1>Little Planet</h1>
  <p class="updated">Cozy village builder for iPhone and iPad</p>

  <p>Three friends, one campfire and a planet small enough to walk around. Gather berries, cut
    wood, learn new ideas around the fire and grow your village through six ages, from the Stone
    Age to the Modern Age. Free to play, plays offline once the later ages
    have loaded, no account.</p>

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
    <li>Reach the Modern Age and other planets open, each with its own weather and rules.</li>
  </ul>

  <h2>Common questions</h2>
  <ul>
    <li><strong>My people are hungry.</strong> When the food runs out, the game counts down to the
      moment someone starves, and everybody looks for food first. Build or upgrade a place that
      makes food before night falls. Wolves take food where it is dark, so keep a fire nearby.</li>
    <li><strong>My village was lost.</strong> When the last adult starves, that village is over. You
      can start it again from the Stone Age. Your other villages, your purchases and what you have
      discovered stay.</li>
    <li><strong>Can I have more than one village?</strong> Yes, from version 1.1 up to five. Open
      Villages on the title screen.</li>
    <li><strong>All my villages are gone.</strong> They are stored only on your device, so deleting
      the game deletes them too.</li>
    <li><strong>I bought something on another device, or before reinstalling.</strong> Open the Shop
      or the Companion Pack panel and tap Restore Purchases, with the same Apple Account.</li>
    <li><strong>The game asks me to download pictures.</strong> From version 1.2 the app brings the
      pictures of the first two ages, and fetches those of the later ages while you play. If your
      village gets there first, tap the download button with a network connection. After that the age
      plays offline too.</li>
    <li><strong>How do I stop sending play data?</strong> From version 1.2, tap "Send play data" on
      the title screen to switch it off or on.</li>
    <li><strong>Language.</strong> The game follows the language of your device. It speaks
      English, Spanish, Portuguese, French, German, Japanese, Korean and Vietnamese, and from version
      1.2 also Italian. You can choose another one for the game alone in the Settings of your
      device, under Little Planet › Language. If you do not see it there, first add a second
      language under General › Language &amp; Region.</li>
  </ul>

  <h2>Privacy</h2>
  <p>No account, and ads only when you choose to watch one. Read the
    <a href="{{ route('public.little-planet.privacy') }}">Little Planet Privacy Policy</a>.</p>
@endsection
