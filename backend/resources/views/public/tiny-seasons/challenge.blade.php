{{--
  Trang của một câu thử thách Tiny Seasons (bản 1.3): bưu thiếp thử thách trong game gửi kèm link
  https://tunastory.com/tiny-seasons/c/<số>. Người có game (bản 1.3 trở lên) chạm link thì iOS mở thẳng
  game ở câu đó (universal link: file apple-app-site-association của tunastory.com có mục Tiny Seasons
  cho /tiny-seasons/c/*); người chưa có game thì tới trang này. $number là tham số của route, 1 đến 12
  (route chặn số khác). Cùng quy tắc với hai trang Tiny Seasons kia: không quảng cáo, không GA4, không
  quảng bá app Stories ($legalPage của layout). Mười hai trang gần như giống nhau nên noindex.
  Chữ và cách dựng: store/CHALLENGE_LINKS.md trong repo Tiny Seasons.
--}}
@extends('public.layout')
@section('title', 'Tiny Seasons challenge #'.$number)
@section('description', 'A friend dared you to solve this island.')
@section('robots', 'noindex, follow')
@section('og_image', asset('images/tiny-seasons/og.jpg'))
@section('og_image_alt', 'Tiny Seasons: little seeds on a floating island with the rain, sun, frost and wind friends')
@push('meta')
<meta name="apple-itunes-app" content="app-id=6836199833, app-argument={{ route('public.tiny-seasons.challenge', ['number' => $number]) }}">
@endpush
@section('content')
  <h1>Tiny Seasons challenge #{{ $number }}</h1>
  <p class="updated">A friend dared you to solve Tiny Seasons challenge #{{ $number }}.</p>

  <a href="https://apps.apple.com/app/id6836199833">
    <img src="{{ asset('images/tiny-seasons/og.jpg') }}" width="1200" height="630"
      alt="Little seeds on a floating island with the rain, sun, frost and wind friends"
      style="display:block;width:100%;height:auto;border-radius:16px;margin:8px 0 16px">
  </a>

  <p>Get Tiny Seasons on the App Store, then open this link again. The challenges open after the
    first 8 levels: the puzzle-piece button on the title screen.</p>

  <p>
    <a href="https://apps.apple.com/app/id6836199833" style="display:inline-block">
      <img src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
        alt="Download on the App Store" width="180" height="60" style="display:block">
    </a>
  </p>

  <div class="card" lang="vi">
    <p style="margin:0">Một người bạn thách bạn giải thử thách số {{ $number }} của Tiny Seasons.</p>
    <p class="meta" style="margin:6px 0 0">Tải Tiny Seasons trên App Store rồi mở lại link này. Thử thách
      mở sau 8 màn đầu: nút mảnh ghép ở màn hình đầu.</p>
  </div>

  <p class="meta">
    <a href="{{ route('public.tiny-seasons') }}">Tiny Seasons help</a> ·
    <a href="{{ route('public.tiny-seasons.privacy') }}">Tiny Seasons Privacy Policy</a>
  </p>
@endsection
