@extends('public.layout')
@section('title', 'Sushi Conveyor Privacy Policy')
@section('description', 'How Sushi Conveyor for iOS handles progress, purchases and optional reminders.')
@section('content')
<h1>Sushi Conveyor Privacy Policy</h1>
<p>This policy covers the iOS release of Sushi Conveyor. You can play without creating an account or signing in.</p>
<h2>Game data on your device</h2>
<p>Your progress, stars, scores, gold, upgrades, daily rewards, settings and unlocked items are saved locally. We do not operate a game account or a cloud save service. Deleting the app removes its local data. Your device backup settings may affect whether copies remain.</p>
<h2>Optional purchases</h2>
<p>Apple handles payment through the App Store. We do not receive your payment card details. The game uses StoreKit to check ownership, deliver items, process restored purchases and respond to refunds. The game stores ownership and delivery information on your device. Apple handles transaction records under its <a href="https://www.apple.com/legal/privacy/">privacy policy</a>.</p>
<h2>Reminders and reviews</h2>
<p>If you enable Reminders, iOS schedules a daily notification on your device. Turn it off in the game’s settings or manage alerts in iOS Settings. We do not use a push server for these reminders. Apple handles any rating or review you choose to submit.</p>
<h2>Analytics and advertising</h2>
<p>The iOS release does not include third-party advertising or analytics services. We do not track players across apps or websites.</p>
<h2>Contact and choices</h2>
<p>If you email us, we use your address and the information you provide to answer your request. For questions or requests about your information, email <a href="mailto:{{ config('app.support_email') }}?subject=Sushi%20Conveyor">{{ config('app.support_email') }}</a>. Please do not send passwords or payment details.</p>
<p><a href="{{ route('public.sushi-conveyor') }}">Sushi Conveyor support</a></p>
@endsection
