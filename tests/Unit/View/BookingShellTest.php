<?php

namespace Tests\Unit\View;

use Tests\TestCase;

class BookingShellTest extends TestCase
{
    public function testBookingShellUsesBrandingAndRetainsConfiguredPublicControls(): void
    {
        $layout = $this->readView('layouts/booking_layout.php');
        $header = $this->readView('components/booking_header.php');
        $footer = $this->readView('components/booking_footer.php');
        $bookingTypeStep = $this->readView('components/booking_type_step.php');

        $this->assertStringContainsString("'display_login_button' => false", $layout);
        $this->assertStringContainsString("'company_logo' => vars('company_logo')", $layout);
        $this->assertStringContainsString("component('company_color_style', ['company_color' => vars('company_color')])", $layout);
        $this->assertStringContainsString("'legal_notice_url' => vars('legal_notice_url')", $layout);
        $this->assertStringContainsString("'imprint_url' => vars('imprint_url')", $layout);
        $this->assertStringContainsString("asset_url('assets/img/favicon_proud.ico')", $layout);
        $this->assertStringContainsString("asset_url('assets/img/logo_80.png')", $layout);
        $this->assertStringContainsString("asset_url('assets/img/logo_256.png')", $layout);
        $this->assertStringContainsString('id="select-language"', $footer);
        $this->assertStringContainsString('if (!empty($legal_notice_url))', $footer);
        $this->assertStringContainsString('if (!empty($imprint_url))', $footer);
        $this->assertStringContainsString('https://proudoptiikka.fi/', $header);
        $this->assertStringContainsString('Etusivu', $header);
        $this->assertStringContainsString('$company_logo ?: asset_url(', $header);
        $this->assertStringContainsString("asset_url('assets/img/logo_gray_cropped.png')", $header);
        $this->assertStringContainsString('Tarvitsetko apua ajanvaraukseen? Soita: 09-4775150', $bookingTypeStep);
        $this->assertStringContainsString('Do you need help? Call us +358 9 477 5150', $bookingTypeStep);
        $this->assertStringContainsString('Copyright © Proud Optiikka 2023 |', $footer);
        $this->assertStringContainsString('https://www.proudoptiikka.fi/tietosuojaseloste', $footer);
        $this->assertStringContainsString("component('privacy_policy_modal'", $layout);

        foreach (['favicon_proud.ico', 'logo_80.png', 'logo_256.png', 'logo_gray_cropped.png'] as $asset) {
            $assetPath = implode(DIRECTORY_SEPARATOR, [dirname(APPPATH), 'assets', 'img', $asset]);
            $this->assertFileExists($assetPath);
        }
    }

    public function testNoCacheMetadataIsScopedToBookingLayout(): void
    {
        $layout = $this->readView('layouts/booking_layout.php');
        $messageLayout = $this->readView('layouts/message_layout.php');

        $metadata = [
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Pragma' => 'no-cache',
            'Expires' => '0',
        ];

        foreach ($metadata as $directive => $value) {
            $meta = '<meta http-equiv="' . $directive . '" content="' . $value . '">';
            $this->assertStringContainsString($meta, $layout);
            $this->assertStringNotContainsString('http-equiv="' . $directive . '"', $messageLayout);
        }

        $this->assertSame(1, substr_count($layout, '<meta name="google" content="notranslate">'));
    }

    private function readView(string $path): string
    {
        $contents = file_get_contents(APPPATH . 'views' . DIRECTORY_SEPARATOR . $path);

        if ($contents === false) {
            $this->fail('Unable to read view: ' . $path);
        }

        return $contents;
    }
}