/* ----------------------------------------------------------------------------
 * Easy!Appointments - Online Appointment Scheduler
 *
 * @package     EasyAppointments
 * @author      A.Tselegidis <alextselegidis@gmail.com>
 * @copyright   Copyright (c) Alex Tselegidis
 * @license     https://opensource.org/licenses/GPL-3.0 - GPLv3
 * @link        https://easyappointments.org
 * @since       v1.5.0
 * ---------------------------------------------------------------------------- */

/**
 * Unavailabilities modal component.
 *
 * This module implements the unavailabilities modal functionality.
 *
 * Old Name: BackendCalendarUnavailabilityEventsModal
 */
App.Components.UnavailabilitiesModal = (function () {
    const $unavailabilitiesModal = $('#unavailabilities-modal');
    const $id = $('#unavailability-id');
    const $startDatetime = $('#unavailability-start');
    const $endDatetime = $('#unavailability-end');
    const $selectProvider = $('#unavailability-provider');
    const $notes = $('#unavailability-notes');
    const $saveUnavailability = $('#save-unavailability');
    const $insertUnavailability = $('#insert-unavailability');
    const $selectFilterItem = $('#select-filter-item');
    const $reloadAppointments = $('#reload-appointments');

    const moment = window.moment;
    let lastStartDatetime = '';

    /**
     * Update the displayed timezone.
     */
    function updateTimezone() {
        const providerId = $selectProvider.val();

        const provider = vars('available_providers').find(
            (availableProvider) => Number(availableProvider.id) === Number(providerId),
        );

        if (provider && provider.timezone) {
            $unavailabilitiesModal.find('.provider-timezone').text(vars('timezones')[provider.timezone]);
        }
    }

    /**
     * Set the unavailability date and time fields using their wall-clock values.
     *
     * @param {String|Date} startDatetime
     * @param {String|Date} endDatetime
     */
    function setDateTimes(startDatetime, endDatetime) {
        App.Utils.UI.setNativeDateTimeValue($startDatetime, startDatetime);
        App.Utils.UI.setNativeDateTimeValue($endDatetime, endDatetime);
        lastStartDatetime = App.Utils.UI.getNativeDateTimeValue($startDatetime);
    }

    /**
     * Move the unavailability end by the same wall-clock delta when its start changes.
     */
    function updateEndDateTimeFromStart() {
        const startDatetime = App.Utils.UI.getNativeDateTimeValue($startDatetime);

        if (!startDatetime) {
            return;
        }

        const previousStartDatetime = lastStartDatetime;
        lastStartDatetime = startDatetime;

        const endDatetime = App.Utils.UI.getNativeDateTimeValue($endDatetime);

        if (!previousStartDatetime || !endDatetime) {
            return;
        }

        const difference = App.Utils.UI.getNativeDateTimeDifferenceInMinutes(previousStartDatetime, startDatetime);

        if (difference) {
            App.Utils.UI.setNativeDateTimeValue(
                $endDatetime,
                App.Utils.UI.addMinutesToNativeDateTimeValue(endDatetime, difference),
            );
        }
    }

    /**
     * Add the component event listeners.
     */
    function addEventListeners() {
        $unavailabilitiesModal.on('show.bs.modal', () => {
            lastStartDatetime = App.Utils.UI.getNativeDateTimeValue($startDatetime);
        });

        $startDatetime.on('change', updateEndDateTimeFromStart);

        /**
         * Event: Provider "Change"
         */
        $selectProvider.on('change', () => {
            updateTimezone();
        });

        /**
         * Event: Manage Unavailability Dialog Save Button "Click"
         *
         * Stores the unavailability period changes or inserts a new record.
         */
        $saveUnavailability.on('click', () => {
            $unavailabilitiesModal.find('.modal-message').addClass('d-none');
            $unavailabilitiesModal.find('.is-invalid').removeClass('is-invalid');

            if (!$selectProvider.val()) {
                $selectProvider.addClass('is-invalid');
                return;
            }

            const startDateTimeValue = App.Utils.UI.getNativeDateTimeValue($startDatetime);

            if (!startDateTimeValue) {
                $startDatetime.addClass('is-invalid');
                return;
            }

            const endDateTimeValue = App.Utils.UI.getNativeDateTimeValue($endDatetime);

            if (!endDateTimeValue) {
                $endDatetime.addClass('is-invalid');

                return;
            }

            const startDatetime = App.Utils.UI.nativeDateTimeToSql(startDateTimeValue);
            const endDatetime = App.Utils.UI.nativeDateTimeToSql(endDateTimeValue);

            if (startDatetime > endDatetime) {
                // Start time is after end time - display message to user.
                $unavailabilitiesModal
                    .find('.modal-message')
                    .text(lang('start_date_before_end_error'))
                    .addClass('alert-danger')
                    .removeClass('d-none');

                $startDatetime.addClass('is-invalid');

                $endDatetime.addClass('is-invalid');

                return;
            }

            // Unavailability period records go to the appointments table.
            const unavailability = {
                start_datetime: startDatetime,
                end_datetime: endDatetime,
                notes: $unavailabilitiesModal.find('#unavailability-notes').val(),
                id_users_provider: $selectProvider.val(),
            };

            if ($id.val() !== '') {
                // Set the id value, only if we are editing an appointment.
                unavailability.id = $id.val();
            }

            const successCallback = () => {
                // Display success message to the user.
                App.Layouts.Backend.displayNotification(lang('unavailability_saved'));

                // Close the modal dialog and refresh the calendar appointments.
                $unavailabilitiesModal.find('.alert').addClass('d-none');

                $unavailabilitiesModal.modal('hide');

                $reloadAppointments.trigger('click');
            };

            App.Http.Calendar.saveUnavailability(unavailability, successCallback, null);
        });

        /**
         * Event : Insert Unavailability Time Period Button "Click"
         *
         * When the user clicks this button a popup dialog appears and the use can set a time period where
         * he cannot accept any appointments.
         */
        $insertUnavailability.on('click', () => {
            resetModal();

            const $dialog = $('#unavailabilities-modal');

            // Set the default datetime values.
            const startMoment = moment();
            let minutesToAdd = (15 - (startMoment.minutes() % 15)) % 15;

            if (startMoment.seconds() || startMoment.milliseconds()) {
                minutesToAdd = minutesToAdd || 15;
            }

            startMoment.add(minutesToAdd, 'minutes').seconds(0).milliseconds(0);

            if ($('.calendar-view').length === 0) {
                $selectProvider.val($selectFilterItem.val()).closest('.form-group').hide();
            }

            const startDatetime = startMoment.format('YYYY-MM-DDTHH:mm');
            const endDatetime = App.Utils.UI.addMinutesToNativeDateTimeValue(startDatetime, 60);

            setDateTimes(startDatetime, endDatetime);

            $dialog.find('.modal-header h3').text(lang('new_unavailability_title'));
            $dialog.modal('show');
        });
    }

    /**
     * Reset unavailability dialog form.
     *
     * Reset the "#unavailabilities-modal" dialog. Use this method to bring the dialog to the initial state
     * before it becomes visible to the user.
     */
    function resetModal() {
        $id.val('');

        // Set default time values
        const startDatetime = moment().format('YYYY-MM-DDTHH:mm');
        const endDatetime = App.Utils.UI.addMinutesToNativeDateTimeValue(startDatetime, 60);

        setDateTimes(startDatetime, endDatetime);

        // Clear the unavailability notes field.
        $notes.val('');
    }

    /**
     * Initialize the module.
     */
    function initialize() {
        for (const index in vars('available_providers')) {
            const provider = vars('available_providers')[index];

            $selectProvider.append(new Option(provider.first_name + ' ' + provider.last_name, provider.id));
        }

        addEventListeners();
    }

    document.addEventListener('DOMContentLoaded', initialize);

    return {
        resetModal,
        setDateTimes,
    };
})();
