{{--
  Trang hỗ trợ của app Stranger Find (iPhone): Support URL trên App Store Connect và dòng
  "Contact support" trong màn Hồ sơ của app trỏ về đây. Apple đòi trang này có cách liên hệ thật.
  Cùng quy tắc với trang privacy và terms bên cạnh: không quảng cáo, không GA4, không quảng bá app
  Stories ($legalPage của layout).
--}}
@extends('public.layout')
@section('title', 'Stranger Find Support')
@section('description', 'Help and contact for Stranger Find, the iPhone app for meeting people nearby: seeing who is around, chatting, staying hidden, blocking, reporting and deleting your account.')
@section('content')
  <h1>Stranger Find</h1>
  <p class="updated">Meet people nearby, for iPhone</p>

  <p>Stranger Find shows the people around you, nearest first, and lets you chat with them in real
    time. You can look around without an account; you only sign in, with Apple, when you want to
    chat. Nobody ever sees your exact location, only an approximate distance.</p>

  <div class="card">
    <p style="margin:0;font-size:18px">
      <a href="mailto:{{ config('app.support_email') }}?subject=Stranger%20Find">{{ config('app.support_email') }}</a>
    </p>
    <p class="meta" style="margin:6px 0 0">
      Questions, bugs or a safety problem: write in English or Vietnamese. Tell us your iPhone
      model and what you were doing in the app, and we usually reply within two days. Reports about
      other people are handled within 24 hours.
    </p>
  </div>

  <h2>Staying safe</h2>
  <ul>
    <li><strong>Block someone.</strong> Open the chat, tap <strong>⋯</strong> and choose Block.
      You disappear from each other's lists and they can no longer message you.</li>
    <li><strong>Report someone.</strong> Tap <strong>⋯</strong> in the chat, touch and hold a
      message, or touch and hold their card in the Nearby list, then pick a reason. We review every report within 24 hours and remove
      people who break the <a href="{{ route('public.stranger-find.terms') }}#community-rules">Community
      Rules</a>.</li>
    <li><strong>Meeting in person.</strong> Meet in a busy public place, tell a friend where you are
      going, and never send money to someone you met in the app.</li>
  </ul>

  <h2>Common questions</h2>
  <ul>
    <li><strong>I don't see anyone.</strong> Check that Stranger Find may use your location
      (iPhone Settings › Stranger Find › Location). The list only shows people who chose to be
      visible and opened the app in the last day, so it can be empty in quiet areas.</li>
    <li><strong>How do I hide myself?</strong> Profile › turn off <em>Show me to people nearby</em>.
      You leave everyone's list at once and your stored position is deleted. You can still chat with
      people you already talk to.</li>
    <li><strong>Change my photo, name or bio.</strong> In Profile, tap your photo to choose a new one
      or remove it, and tap Edit for your name and bio.</li>
    <li><strong>Message notifications.</strong> Profile › Notifications shows whether they are on;
      tap it to change it in iPhone Settings.</li>
    <li><strong>Ads.</strong> A small banner sits at the top of the app. Ads are never personalised.
      In the European Economic Area, the United Kingdom and Switzerland you can change your choice
      at any time in Profile › Ad privacy choices.</li>
    <li><strong>Delete my account.</strong> Profile › Delete account. Your profile, photo,
      location and all your chats are deleted right away and cannot be restored.</li>
  </ul>

  <h2>Privacy and rules</h2>
  <p>Read the <a href="{{ route('public.stranger-find.privacy') }}">Stranger Find Privacy Policy</a>
    and the <a href="{{ route('public.stranger-find.terms') }}">Terms of Use and Community Rules</a>.</p>
@endsection
