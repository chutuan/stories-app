<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Trang hỗ trợ và chính sách quyền riêng tư của game Little Planet. App Store Connect của game trỏ về
 * đúng hai đường dẫn này, nên chúng phải luôn trả 200 và không mang quảng cáo, GA4 hay lời mời
 * tải app Stories.
 */
class LittlePlanetPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_hai_trang_mo_duoc_va_tro_nhau(): void
    {
        $this->get('/little-planet')->assertOk()
            ->assertSee('Little Planet')
            ->assertSee(route('public.little-planet.privacy'), false)
            ->assertSee('mailto:'.config('app.support_email'), false);

        $this->get('/little-planet/privacy')->assertOk()
            ->assertSee('Little Planet Privacy Policy')
            ->assertSee('non-personalised', false)
            ->assertSee(route('public.little-planet'), false);
    }

    /** Bản 1.1 bán ba thú cưng, báo thành tích cho Game Center và chia sẻ ảnh: trang phải nói đủ. */
    public function test_chinh_sach_noi_du_nhung_gi_game_dung(): void
    {
        $this->get('/little-planet/privacy')->assertOk()
            ->assertSeeInOrder(['Companion Pack', 'Star Pets', 'Cloud Bunny', 'Star Foxling', 'Jade'])
            ->assertSee('Game Center')
            ->assertSee('Pictures of your planet')
            ->assertSee('Google AdMob');

        $this->get('/little-planet')->assertOk()
            ->assertSee('Restore Purchases')
            ->assertSee('Japanese');
    }

    public function test_khong_quang_cao_khong_ga_khong_moi_tai_app_stories(): void
    {
        config(['app.admob_publisher_id' => 'pub-123', 'app.ga_measurement_id' => 'G-TEST']);

        foreach (['/little-planet', '/little-planet/privacy'] as $url) {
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
        foreach (['/little-planet', '/little-planet/privacy'] as $url) {
            $this->get($url)->assertOk()->assertHeader('Cache-Control');
            $this->assertStringContainsString('s-maxage', (string) $this->get($url)->headers->get('Cache-Control'));
        }
    }
}
