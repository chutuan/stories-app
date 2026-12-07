<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Trang hỗ trợ, chính sách quyền riêng tư và điều khoản của app Stranger Find. App Store Connect, AdMob và
 * màn Hồ sơ/Đăng nhập của app trỏ về đúng ba đường dẫn này (cùng mỏ neo #community-rules), nên chúng phải
 * luôn trả 200 và không mang quảng cáo, GA4 hay lời mời tải app Stories.
 */
class StrangerFindPagesTest extends TestCase
{
    use RefreshDatabase;

    private const URLS = ['/stranger-find', '/stranger-find/privacy', '/stranger-find/terms'];

    public function test_ba_trang_mo_duoc_va_tro_nhau(): void
    {
        $this->get('/stranger-find')->assertOk()
            ->assertSee('Stranger Find')
            ->assertSee(route('public.stranger-find.privacy'), false)
            ->assertSee(route('public.stranger-find.terms'), false)
            ->assertSee('mailto:'.config('app.support_email'), false);

        $this->get('/stranger-find/privacy')->assertOk()
            ->assertSee('Stranger Find Privacy Policy')
            ->assertSee('Sign in with Apple')
            ->assertSee('200 metres')
            ->assertSee('Apple Push Notification service')
            ->assertSee('Google Mobile Ads SDK')
            ->assertSee('OpenAI')
            ->assertSee('App Tracking Transparency')
            ->assertSee('18 or older')
            ->assertSee(route('public.stranger-find'), false);

        $this->get('/stranger-find/terms')->assertOk()
            ->assertSee('Stranger Find Terms of Use')
            ->assertSee('id="community-rules"', false)
            ->assertSee('zero tolerance for objectionable content and abusive users', false)
            ->assertSee('within 24 hours', false)
            ->assertSee(route('public.stranger-find.privacy'), false);
    }

    public function test_khong_quang_cao_khong_ga_khong_moi_tai_app_stories(): void
    {
        config(['app.admob_publisher_id' => 'pub-123', 'app.ga_measurement_id' => 'G-TEST']);

        foreach (self::URLS as $url) {
            $html = $this->get($url)->assertOk()->getContent();
            $this->assertStringNotContainsString('adsbygoogle', $html);
            $this->assertStringNotContainsString('googletagmanager', $html);
            $this->assertStringNotContainsString('apple-itunes-app', $html);
            $this->assertStringNotContainsString('app-qr.svg', $html);
            $this->assertStringNotContainsString('id="app-prompt"', $html);
        }
    }

    public function test_duoc_cache_o_bien(): void
    {
        foreach (self::URLS as $url) {
            $this->get($url)->assertOk()->assertHeader('Cache-Control');
            $this->assertStringContainsString('s-maxage', (string) $this->get($url)->headers->get('Cache-Control'));
        }
    }
}
