@extends('public.layout')
@section('title', 'Sushi Conveyor Support')
@section('description', 'Help with playing Sushi Conveyor and restoring optional decorations on iOS.')
@section('content')
<h1>Sushi Conveyor support</h1>
<h2>Routing dishes</h2>
<p>Tap the belt to start. Tap a red arrow to direct the next plate toward the matching customer. Tap a stored plate when a customer orders that dish. Keep space in your four slots.</p>
<h2>Restoring decorations</h2>
<p>Use the Apple Account that bought the pack. Connect to the internet, open Store and tap Restore purchases. Restoring brings back eligible decorations. It does not repeat the first-purchase gold bonus or restore local level progress.</p>
<h2>Daily reminders</h2>
<p>Use the gear on the main screen to turn Reminders on or off. If an alert is missing, check notification permissions for Sushi Conveyor in iOS Settings.</p>
<h2>Need help?</h2>
<p>Email <a href="mailto:{{ config('app.support_email') }}?subject=Sushi%20Conveyor">{{ config('app.support_email') }}</a> with your iPhone model, iOS version and a description of the issue. Never send passwords or payment details.</p>
<p><a href="{{ route('public.sushi-conveyor.privacy') }}">Privacy policy</a></p>
@endsection
