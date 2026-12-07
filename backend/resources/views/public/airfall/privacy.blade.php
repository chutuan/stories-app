{{--
  Chính sách quyền riêng tư của game AIRFALL (iPhone), một app khác của cùng người phát hành,
  chỉ mượn chỗ trên tunastory.com. App Store Connect của game trỏ Privacy Policy URL về trang
  này, nên đừng đổi đường dẫn. Nội dung phải khớp game (repo "new pixel"): bản 1.0 không quảng
  cáo, không mua trong app, không SDK bên thứ ba, không analytics, không server, không link ra
  ngoài; App Privacy khai "Data Not Collected". Thêm quảng cáo hay SDK nào thì sửa trang này trước.
  Không quảng cáo, không GA4, không quảng bá app Stories: route nằm trong $legalPage của layout.
--}}
@extends('public.layout')
@section('title', 'AIRFALL Privacy Policy')
@section('description', 'What the AIRFALL digging game for iPhone does with data: nothing. No ads, no analytics, no account; progress stays on your device.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.airfall') }}">AIRFALL</a> ›
    Privacy Policy
  </p>

  <h1>AIRFALL Privacy Policy</h1>
  <p class="updated">Last updated: 7 December 2026</p>

  <p>This policy explains what the <strong>AIRFALL</strong> digging game for iPhone does with
    data. AIRFALL is made by Tuan Chu Duc, who also publishes {{ config('app.site_name') }}.
    In short: <strong>the game collects no data at all.</strong> Nothing you do in the game is sent
    to us or to anyone else.</p>

  <h2>No account, no sign-up</h2>
  <p>AIRFALL does not ask you to register or log in and never asks for your name, email address
    or phone number. We run no server for the game, we do not build a profile of you and we do not
    sell or share data with anyone.</p>

  <h2>What stays on your device</h2>
  <p>To remember your progress, the game stores the following only on your iPhone. It is never
    sent to us:</p>
  <ul>
    <li>your coins, camp upgrades and best results (depth, payout, streak, number of runs)</li>
    <li>the relics you have found and which ones you wear</li>
    <li>the expedition goals you have reached</li>
    <li>which beginner tips you have already seen</li>
    <li>whether sound and music are on or off</li>
  </ul>
  <p>Uninstalling the game deletes all of it. It is not backed up to us.</p>

  <h2>No ads, no purchases, no tracking</h2>
  <p>AIRFALL shows no advertising, has no in-app purchases and contains no analytics,
    advertising, crash-reporting, social, login or other third-party SDK. It never asks for
    permission to track you across apps and websites owned by other companies, and it does not
    track you. The game does not need an internet connection.</p>

  <h2>What the game does not use</h2>
  <p>AIRFALL does not use the camera, microphone, photos, contacts or location services. It has
    no links that lead out of the game.</p>

  <h2>Children</h2>
  <p>We do not collect any personal information from anyone, including children: there is no
    account, no chat, no sharing and no way to enter a name, photo or contact details.</p>

  <h2>Your choices</h2>
  <ul>
    <li>Delete everything the game stores by uninstalling it.</li>
    <li>Ask us a question at
      <a href="mailto:{{ config('app.support_email') }}">{{ config('app.support_email') }}</a>.</li>
  </ul>

  <h2>Changes</h2>
  <p>If the game ever changes what it does with data, we will update this policy before that
    version is released, and change the date at the top of this page.</p>
@endsection
