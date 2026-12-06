{{--
  Điều khoản sử dụng và Quy tắc cộng đồng của app Stranger Find (iPhone). App mở trang này từ màn
  Đăng nhập và Hồ sơ; dòng "Community Rules" mở thẳng #community-rules, nên đừng đổi đường dẫn hay
  id đó. App có nội dung do người dùng tạo (chat với người lạ) nên Apple (Guideline 1.2) đòi điều
  khoản nói rõ không dung thứ nội dung phản cảm và người dùng lạm dụng, có chặn, có báo cáo, và xử lý
  báo cáo trong 24 giờ. Quy tắc phải khớp câu đồng ý trong app (18+, tôn trọng, không quấy rối,
  không nội dung khiêu dâm, không spam) và các lý do báo cáo (spam, quấy rối, không phù hợp, mạo
  danh, dưới 18 tuổi, khác).
--}}
@extends('public.layout')
@section('title', 'Stranger Find Terms of Use')
@section('description', 'Terms of Use and Community Rules for Stranger Find, the iPhone app for meeting people nearby: 18+ only, be respectful, no harassment, no explicit content, no spam.')
@section('content')
  <p class="crumbs">
    <a href="{{ route('public.stranger-find') }}">Stranger Find</a> ›
    Terms of Use
  </p>

  <h1>Stranger Find Terms of Use</h1>
  <p class="updated">Last updated: 6 December 2026</p>

  <p>These terms are an agreement between you and Tuan Chu Duc, who makes <strong>Stranger
    Find</strong>, the iPhone app for meeting people nearby. By using the app you accept these terms,
    the <a href="#community-rules">Community Rules</a> below and the
    <a href="{{ route('public.stranger-find.privacy') }}">Privacy Policy</a>. They apply in addition
    to Apple's <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" rel="noopener">Standard
    License Agreement</a> for apps from the App Store.</p>

  <h2>Who can use Stranger Find</h2>
  <ul>
    <li>You must be <strong>18 or older</strong>.</li>
    <li>One account per person, and the account must be yours. Do not share it or use someone
      else's.</li>
    <li>You must not use the app if the law where you live does not allow you to, or if we have
      removed you from it before.</li>
  </ul>

  {{-- scroll-margin: khi mở thẳng #community-rules, tiêu đề không bị thanh đầu trang (sticky) che. --}}
  <h2 id="community-rules" style="scroll-margin-top:88px">Community Rules</h2>
  <p>Stranger Find only works if people feel safe talking to someone new. We have
    <strong>zero tolerance for objectionable content and abusive users</strong>. When you chat,
    and in your name, bio and photo:</p>
  <ol>
    <li><strong>Be respectful.</strong> Treat people the way you would face to face. If someone
      does not want to talk, let them go.</li>
    <li><strong>No harassment.</strong> No insults, threats, bullying, stalking, unwanted advances
      or repeated messages to someone who has not replied.</li>
    <li><strong>No hate.</strong> Nothing that attacks people for their race, ethnicity, nationality,
      religion, gender, sexual orientation, disability or age.</li>
    <li><strong>No explicit content.</strong> No nudity, sexual content or sexual requests, and no
      violent or shocking images or text.</li>
    <li><strong>No spam or scams.</strong> No advertising, selling, links to other services, requests
      for money, gifts or investments, or fake accounts.</li>
    <li><strong>Be yourself.</strong> Do not pretend to be another person, a brand or an
      organisation.</li>
    <li><strong>Respect privacy.</strong> Do not share anyone else's personal information, photos or
      messages without their permission.</li>
    <li><strong>Nothing illegal.</strong> Do not use the app for anything against the law, including
      selling drugs or weapons, or anything that harms minors. Anyone under 18 is not allowed.</li>
  </ol>

  <h2>Blocking, reporting and what we do</h2>
  <ul>
    <li>You can <strong>block</strong> anyone from a chat (tap ⋯). Blocked people disappear from
      your lists and cannot message you.</li>
    <li>You can <strong>report</strong> a person or a single message from a chat, or a person from
      the Nearby list (touch and hold their card).</li>
    <li>We review every report <strong>within 24 hours</strong>. When content breaks these rules we
      remove it, and we remove the account of the person who posted it. Serious or repeated
      violations lead to a permanent ban, and where the law requires it we pass information to the
      authorities.</li>
    <li>We may also remove content or accounts that break these rules without a report.</li>
  </ul>

  <h2>Meeting people safely</h2>
  <p>We do not run background checks and cannot verify who people are. If you decide to meet
    someone, meet in a busy public place, tell a friend where you are going, keep your own way home,
    and never send money or financial details to someone you met in the app. If you feel unsafe,
    leave and contact local emergency services.</p>

  <h2>Your content</h2>
  <p>You are responsible for your profile and messages. You keep ownership of them, and you give us
    permission to store, process and show them to the people you choose to share them with, only as
    needed to run the app. Do not post anything you do not have the right to share.</p>

  <h2>The service</h2>
  <ul>
    <li>The app is free and shows a small ad banner. Ads are described in the Privacy Policy.</li>
    <li>We try to keep Stranger Find running well, but we provide it <em>as is</em>, without any
      promise that it will always be available or free of errors. We may change or stop features,
      or the whole app.</li>
    <li>We are not responsible for what other users say or do, in the app or when you meet them. To
      the extent the law allows, we are not liable for indirect or consequential losses arising from
      your use of the app.</li>
  </ul>

  <h2>Ending your use</h2>
  <p>You can stop using Stranger Find at any time and delete your account in Profile › Delete
    account. We may suspend or remove your account if you break these terms.</p>

  <h2>Changes and contact</h2>
  <p>If we change these terms we will update this page and the date at the top; important changes
    will also be shown in the app. Questions, or a safety problem that cannot wait:
    <a href="mailto:{{ config('app.support_email') }}?subject=Stranger%20Find">{{ config('app.support_email') }}</a>.</p>
@endsection
