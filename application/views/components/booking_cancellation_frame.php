<?php
/**
 * Local variables.
 *
 * @var bool $manage_mode
 * @var array $appointment_data
 */
?>

<?php if ($manage_mode): ?>
    <div id="cancel-appointment-frame" class="booking-header-bar d-flex gap-3 justify-content-between align-items-center py-2 px-3 m-0 bg-warning-subtle">
        <div class="flex-fill">
            <small><?= lang('cancel_appointment_hint') ?></small>
        </div>
        <div class="text-end">
            <button id="edit-appointment" type="button" class="btn btn-primary btn-sm text-nowrap me-2">
                <i class="fas fa-edit me-2"></i>
                <?= lang('edit') ?>
            </button>
            <form id="cancel-appointment-form" class="d-inline-block" method="post"
                  action="<?= site_url('booking_cancellation/of/' . $appointment_data['hash']) ?>">

                <input id="hidden-cancellation-reason" name="cancellation_reason" type="hidden">

                <button id="cancel-appointment" class="btn btn-warning btn-sm text-nowrap">
                    <i class="fas fa-trash me-2"></i>
                    <?= lang('cancel_appointment_title') ?>
                </button>
            </form>
        </div>
    </div>
<?php endif; ?>
