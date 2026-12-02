<?php defined('BASEPATH') or exit('No direct script access allowed');

/* ----------------------------------------------------------------------------
 * Easy!Appointments - Online Appointment Scheduler
 *
 * @package     EasyAppointments
 * @author      A.Tselegidis <alextselegidis@gmail.com>
 * @copyright   Copyright (c) Alex Tselegidis
 * @license     https://opensource.org/licenses/GPL-3.0 - GPLv3
 * @link        https://easyappointments.org
 * @since       v1.3.0
 * ---------------------------------------------------------------------------- */

/**
 * Assets URL helper function.
 *
 * This function will create an asset file URL that includes a cache busting parameter in order
 * to invalidate the browser cache in case of an update.
 *
 * @param string $uri Relative URI (just like the one used in the base_url helper).
 * @param string|null $protocol Valid URI protocol.
 *
 * @return string Returns the final asset URL.
 */
function asset_url(string $uri = '', ?string $protocol = null): string
{
    $cache_busting_nonce = (string) config('cache_busting_token');
    $asset_path = FCPATH . ltrim($uri, '/\\');

    if (is_file($asset_path)) {
        $asset_modified_at = filemtime($asset_path);

        if ($asset_modified_at !== false) {
            $cache_busting_nonce .= '-' . $asset_modified_at;
        }
    }

    $query_separator = str_contains($uri, '?') ? '&' : '?';

    return base_url($uri . $query_separator . 'v=' . rawurlencode($cache_busting_nonce), $protocol);
}
