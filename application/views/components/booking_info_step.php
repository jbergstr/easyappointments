<?php
/**
 * Local variables.
 *
 * @var string $display_first_name
 * @var string $require_first_name
 * @var string $display_last_name
 * @var string $require_last_name
 * @var string $display_email
 * @var string $require_email
 * @var string $display_phone_number
 * @var string $require_phone_number
 * @var string $display_address
 * @var string $require_address
 * @var string $display_city
 * @var string $require_city
 * @var string $display_zip_code
 * @var string $require_zip_code
 * @var string $display_notes
 * @var string $require_notes
 */
?>

<div id="wizard-frame-3" class="wizard-frame p-3 p-md-4" style="display:none;">
    <div class="frame-container py-3" style="min-height: 500px;">

        <h2 class="frame-title fw-light text-center mb-4 text-muted"><?= lang('customer_information') ?></h2>

        <div class="booking-summary border rounded p-3 mx-auto mb-4" style="max-width: 630px;" aria-live="polite" hidden></div>

        <div class="row frame-content">
            <div class="col-12 col-lg-6 field-col mx-auto">
                <?php if ($display_first_name): ?>
                    <div class="mb-3">
                        <label for="first-name" class="form-label">
                            <?= lang('first_name') ?>
                            <?php if ($require_first_name): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="first-name"
                               class="<?= $require_first_name ? 'required' : '' ?> form-control" maxlength="100"/>
                    </div>
                <?php endif; ?>

                <?php if ($display_last_name): ?>
                    <div class="mb-3">
                        <label for="last-name" class="form-label">
                            <?= lang('last_name') ?>
                            <?php if ($require_last_name): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="last-name"
                               class="<?= $require_last_name ? 'required' : '' ?> form-control" maxlength="120"/>
                    </div>
                <?php endif; ?>

                <?php if ($display_email): ?>
                    <div class="mb-3">
                        <label for="email" class="form-label">
                            <?= lang('email') ?>
                            <?php if ($require_email): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="email"
                               class="<?= $require_email ? 'required' : '' ?> form-control" maxlength="120"/>
                    </div>
                <?php endif; ?>

                <?php if ($display_phone_number): ?>
                    <div class="mb-3">
                        <label for="phone-number" class="form-label">
                            <?= lang('phone_number') ?>
                            <?php if ($require_phone_number): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="phone-number" maxlength="60"
                               class="<?= $require_phone_number ? 'required' : '' ?> form-control"/>
                    </div>
                <?php endif; ?>

                <?php component('custom_fields'); ?>

            </div>

            <div class="col-12 col-lg-6 field-col mx-auto">
                <?php if ($display_address): ?>
                    <div class="mb-3">
                        <label for="address" class="form-label">
                            <?= lang('address') ?>
                            <?php if ($require_address): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="address" class="<?= $require_address ? 'required' : '' ?> form-control"
                               maxlength="120"/>
                    </div>
                <?php endif; ?>
                <?php if ($display_city): ?>
                    <div class="mb-3">
                        <label for="city" class="form-label">
                            <?= lang('city') ?>
                            <?php if ($require_city): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="city" class="<?= $require_city ? 'required' : '' ?> form-control"
                               maxlength="120"/>
                    </div>
                <?php endif; ?>
                <?php if ($display_zip_code): ?>
                    <div class="mb-3">
                        <label for="zip-code" class="form-label">
                            <?= lang('zip_code') ?>
                            <?php if ($require_zip_code): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <input type="text" id="zip-code" class="<?= $require_zip_code ? 'required' : '' ?> form-control"
                               maxlength="120"/>
                    </div>
                <?php endif; ?>
                <?php if ($display_notes): ?>
                    <div class="mb-3">
                        <label for="notes" class="form-label">
                            <?= lang('notes') ?>
                            <?php if ($require_notes): ?>
                                <span class="text-danger">*</span>
                            <?php endif; ?>
                        </label>
                        <textarea id="notes" maxlength="500"
                                  class="<?= $require_notes ? 'required' : '' ?> form-control" rows="1"></textarea>
                    </div>
                <?php endif; ?>

                <?php if (!vars('manage_mode')): ?>
                <div class="mb-3">
                    <div class="form-check">
                        <input type="checkbox" id="remember-me" class="form-check-input">
                        <label for="remember-me" class="form-check-label">
                            <?= lang('remember_me') ?>
                        </label>
                    </div>
                    <div class="form-text text-muted small">
                        <?= lang('remember_me_hint') ?>
                    </div>
                </div>
                <?php endif; ?>

                <div class="mb-3">
                    <div class="form-check">
                        <input type="checkbox" id="allow-marketing" class="form-check-input" checked>
                        <label for="allow-marketing" class="form-check-label">
                            <?= lang('allow_marketing') ?>
                        </label>
                    </div>
                </div>

            </div>

        </div>

        <?php if (setting('require_captcha')): ?>
            <?php if (setting('altcha_enabled') === '1'): ?>
                <div class="row frame-content m-auto" style="max-width: 630px;">
                    <div class="col">
                        <div id="altcha-widget" class="altcha-widget mb-2"></div>
                        <input type="hidden" id="altcha-payload" value="">
                        <span id="altcha-hint" class="help-block text-danger small" style="opacity:0">&nbsp;</span>
                    </div>
                </div>
            <?php else: ?>
                <div class="row frame-content m-auto" style="max-width: 630px;">
                    <div class="col">
                        <label class="captcha-title float-start my-2 mb-2 me-md-4" for="captcha-text">
                            CAPTCHA
                            <button class="btn btn-link text-dark text-decoration-none py-0">
                                <i class="fas fa-sync-alt"></i>
                            </button>
                        </label>
                        <img class="captcha-image float-start float-md-end mb-4 rounded" src="<?= site_url(
                            'captcha',
                        ) ?>" alt="CAPTCHA">
                        <input id="captcha-text" class="captcha-text form-control w-100 mb-4" type="text" value=""/>
                        <span id="captcha-hint" class="help-block text-danger small" style="opacity:0">&nbsp;</span>
                    </div>
                </div>
            <?php endif; ?>
        <?php endif; ?>

        <div class="d-flex fs-6 justify-content-around m-auto" style="max-width: 630px;">
            <?php if (vars('display_terms_and_conditions')): ?>
                <div class="form-check mb-3">
                    <input type="checkbox" class="required form-check-input" id="accept-to-terms-and-conditions">
                    <label class="form-check-label" for="accept-to-terms-and-conditions">
                        <?= strtr(lang('read_and_agree_to_terms_and_conditions'), [
                            '{$link}' => '<a href="#" data-bs-toggle="modal" data-bs-target="#terms-and-conditions-modal">',
                            '{/$link}' => '</a>',
                        ]) ?>
                    </label>
                </div>
            <?php endif; ?>

            <?php if (vars('display_privacy_policy')): ?>
                <div class="form-check mb-3">
                    <input type="checkbox" class="required form-check-input" id="accept-to-privacy-policy">
                    <label class="form-check-label" for="accept-to-privacy-policy">
                        <?= strtr(lang('read_and_agree_to_privacy_policy'), [
                            '{$link}' => '<a href="#" data-bs-toggle="modal" data-bs-target="#privacy-policy-modal">',
                            '{/$link}' => '</a>',
                        ]) ?>
                    </label>
                </div>
            <?php endif; ?>
        </div>
    </div>

    <div class="command-buttons text-center my-3 mx-auto d-md-flex justify-content-md-between">
        <button type="button" id="button-back-3" class="btn button-back btn-outline-secondary" style="min-width: 120px; margin-right: 10px;"
                data-step_index="3">
            <i class="fas fa-chevron-left me-2"></i>
            <?= lang('back') ?>
        </button>
        <form id="book-appointment-form" class="d-inline-block" method="post">
            <button id="book-appointment-submit" type="button" class="btn btn-primary w-100">
                <i class="fas fa-check-square me-2"></i>
                <?= vars('manage_mode') ? lang('update') : lang('confirm') ?>
            </button>
            <input type="hidden" name="csrfToken"/>
            <input type="hidden" name="post_data"/>
        </form>
    </div>
</div>
