<?php
/**
 * Local variables.
 *
 * @var array $available_services
 */
?>

<div id="wizard-frame-1" class="wizard-frame p-3 p-md-4" style="visibility: hidden;">
    <div class="frame-container py-3" style="min-height: 500px;">
        <h2 class="frame-title fw-light text-center mb-4 text-muted mt-md-5"><?= lang('service_and_provider') ?></h2>

        <div class="row frame-content">
            <div class="col col-lg-8 offset-md-2">
                <div class="mb-3">
                    <label id="service-selection-label" for="select-service" class="fs-5 mb-2">
                        <strong><?= lang('service') ?></strong>
                    </label>

                    <select id="select-service" class="form-select visually-hidden">
                        <option value="">
                            <?= lang('please_select') ?>
                        </option>
                        <?php
                        $render_service_option = static function (array $service): string {
                            $is_link_only = str_starts_with((string) ($service['service_category_name'] ?? ''), '!');

                            return '<option value="' .
                                e($service['id']) .
                                '" data-service-id="' .
                                e($service['id']) .
                                '" data-duration="' .
                                e($service['duration'] ?? '') .
                                '" data-location="' .
                                e($service['location'] ?? '') .
                                '" data-link-only="' .
                                ($is_link_only ? 'true' : 'false') .
                                '">' .
                                e($service['name']) .
                                '</option>';
                        };

                        // Group services by category, only if there is at least one service with a parent category.
                        $has_category = false;
                        foreach ($available_services as $service) {
                            if (!empty($service['service_category_id'])) {
                                $has_category = true;
                                break;
                            }
                        }

                        if ($has_category) {
                            $grouped_services = [];

                            foreach ($available_services as $service) {
                                if (!empty($service['service_category_id'])) {
                                    if (!isset($grouped_services[$service['service_category_name']])) {
                                        $grouped_services[$service['service_category_name']] = [];
                                    }

                                    $grouped_services[$service['service_category_name']][] = $service;
                                }
                            }

                            // We need the uncategorized services at the end of the list, so we will use another
                            // iteration only for the uncategorized services.
                            $grouped_services['uncategorized'] = [];
                            foreach ($available_services as $service) {
                                if ($service['service_category_id'] == null) {
                                    $grouped_services['uncategorized'][] = $service;
                                }
                            }

                            foreach ($grouped_services as $key => $group) {
                                $group_label =
                                    $key !== 'uncategorized' ? $group[0]['service_category_name'] : 'Uncategorized';

                                if (count($group) > 0) {
                                    echo '<optgroup label="' . e($group_label) . '">';
                                    foreach ($group as $service) {
                                        echo $render_service_option($service);
                                    }
                                    echo '</optgroup>';
                                }
                            }
                        } else {
                            foreach ($available_services as $service) {
                                echo $render_service_option($service);
                            }
                        }
                        ?>
                    </select>

                    <div id="booking-service-cards" class="row g-3" role="group" aria-labelledby="service-selection-label">
                        <?php
                        $sorted_available_services = $available_services;
                        usort(
                            $sorted_available_services,
                            static fn(array $a, array $b): int =>
                                (float) ($a['duration'] ?? 0) <=> (float) ($b['duration'] ?? 0),
                        );

                        foreach ($sorted_available_services as $service):
                            if (str_starts_with((string) ($service['service_category_name'] ?? ''), '!')) {
                                continue;
                            }
                            ?>
                            <div class="col-12 col-md-6">
                                <button
                                    type="button"
                                    class="booking-service-card"
                                    data-service-id="<?= e($service['id']) ?>"
                                    data-duration="<?= e($service['duration'] ?? '') ?>"
                                    aria-pressed="false"
                                >
                                    <span class="booking-service-card__name"><?= e($service['name']) ?></span>
                                    <span class="booking-service-card__description"><?= e($service['description'] ?? '') ?></span>
                                </button>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </div>

                <div id="service-guide" class="small text-center text-muted mb-4">
                    <p class="mb-1">Tarvitsetko apua ajanvaraukseen? Soita: 09-4775150</p>
                    <p class="mb-0 fst-italic">Do you need help? Call us +358 9 477 5150</p>
                </div>

                <div class="mb-3" hidden>
                    <label for="select-provider" class="fs-5 mb-2">
                        <strong><?= lang('provider') ?></strong>
                    </label>

                    <select id="select-provider" class="form-select mb-4">
                        <option value="">
                            <?= lang('please_select') ?>
                        </option>
                    </select>
                </div>

                <div id="service-description" class="small overflow-auto shadow-none" style="max-height: 153px;">
                    <!-- JS -->
                </div>

            </div>
        </div>
    </div>

    <div class="command-buttons text-center my-3 mx-auto d-md-flex justify-content-md-between">
        <span>&nbsp;</span>

        <button type="button" id="button-next-1" class="btn button-next btn-dark" style="min-width: 120px; margin-right: 10px;"
                data-step_index="1">
            <?= lang('next') ?>
            <i class="fas fa-chevron-right ms-2"></i>
        </button>
    </div>
</div>
