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
 * Booking HTTP client.
 *
 * This module implements the booking related HTTP requests.
 *
 * Old Name: FrontendBookApi
 */
App.Http.Booking = (function () {
    const $selectDate = $('#select-date');
    const $selectTime = $('#select-time');
    const $selectService = $('#select-service');
    const $selectProvider = $('#select-provider');
    const $availableHours = $('#available-hours');
    const $availableHoursMessage = $('#available-hours-message');
    const $captchaHint = $('#captcha-hint');
    const $captchaTitle = $('.captcha-title');

    const MONTH_SEARCH_LIMIT = 2; // Months in the future

    const moment = window.moment;

    let unavailableDatesBackup;
    let selectedDateStringBackup;
    let searchedMonthStart;
    let searchedMonthCounter = 0;
    let unavailableDatesRequestId = 0;
    let availableHoursRequestId = 0;

    function clearAvailableHours() {
        $selectTime.hide();
        $availableHours.empty().prop('hidden', true);
        $availableHoursMessage.empty().prop('hidden', true);
    }

    function setDatePickerAvailabilityLoading(isLoading) {
        const datePicker = $selectDate[0]._flatpickr;

        datePicker.calendarContainer.classList.toggle('availability-loading', isLoading);
        datePicker.calendarContainer.setAttribute('aria-busy', String(isLoading));

        const disabledDates = isLoading
            ? [() => true]
            : (unavailableDatesBackup || []).map((unavailableDate) => new Date(unavailableDate + 'T00:00'));

        datePicker.set('disable', disabledDates);
    }

    function invalidateAvailabilityRequests() {
        unavailableDatesRequestId++;
        availableHoursRequestId++;
        searchedMonthStart = undefined;
        searchedMonthCounter = 0;
        unavailableDatesBackup = [];
        selectedDateStringBackup = undefined;
        clearAvailableHours();
        setDatePickerAvailabilityLoading(false);
    }

    /**
     * Get Available Hours
     *
     * This function makes an AJAX call and returns the available hours for the selected service,
     * provider and date.
     *
     * @param {String} selectedDate The selected date of the available hours we need.
     */
    function getAvailableHours(selectedDate) {
        const requestId = ++availableHoursRequestId;

        clearAvailableHours();

        // Find the selected service duration (it is going to be send within the "data" object).
        const serviceId = $selectService.val();
        const providerId = $selectProvider.val();
        const selectedTimezone = $('#select-timezone').val();

        if (!serviceId || !providerId || !selectedDate) {
            return $.Deferred().resolve().promise();
        }

        // Default value of duration (in minutes).
        let serviceDuration = 15;

        const service = vars('available_services').find(
            (availableService) => Number(availableService.id) === Number(serviceId),
        );

        if (service) {
            serviceDuration = service.duration;
        }

        // If the manage mode is true then the appointment's start date should return as available too.
        const appointmentId = vars('manage_mode') ? vars('appointment_data').id : null;

        // Make ajax post request and get the available hours.
        const url = App.Utils.Url.siteUrl('booking/get_available_hours');

        const data = {
            csrf_token: vars('csrf_token'),
            service_id: serviceId,
            provider_id: providerId,
            selected_date: selectedDate,
            service_duration: serviceDuration,
            manage_mode: Number(vars('manage_mode') || 0),
            appointment_id: appointmentId,
        };

        return $.post(url, data)
            .done((response) => {
                if (!isCurrentAvailableHoursRequest(requestId, serviceId, providerId, selectedDate, selectedTimezone)) {
                    return;
                }

                $availableHours.empty();

                // The response contains the available hours for the selected provider and service. Fill the available
                // hours div with response data.
                if (response.length > 0) {
                    let availableProviderId = providerId;

                    if (availableProviderId === 'any-provider') {
                        for (const availableProvider of vars('available_providers')) {
                            if (availableProvider.services.indexOf(Number(serviceId)) !== -1) {
                                availableProviderId = availableProvider.id; // Use first available provider.
                                break;
                            }
                        }
                    }

                    const provider = vars('available_providers').find(
                        (availableProvider) => Number(availableProviderId) === Number(availableProvider.id),
                    );

                    if (!provider) {
                        throw new Error('Could not find provider.');
                    }

                    const providerTimezone = provider.timezone;
                    const timeFormat = vars('time_format') === 'regular' ? 'h:mm a' : 'HH:mm';

                    response.forEach((availableHour) => {
                        const availableHourMoment = moment
                            .tz(selectedDate + ' ' + availableHour + ':00', providerTimezone)
                            .tz(selectedTimezone);

                        if (availableHourMoment.format('YYYY-MM-DD') !== selectedDate) {
                            return; // Due to the selected timezone the available hour belongs to another date.
                        }

                        $availableHours.append(
                            $('<button/>', {
                                'class': 'btn btn-outline-secondary w-100 shadow-none available-hour',
                                'data': {
                                    'value': availableHour,
                                },
                                'text': availableHourMoment.format(timeFormat),
                            }),
                        );
                    });

                    if (App.Pages.Booking.manageMode) {
                        // Set the appointment's start time as the default selection (if still available).
                        // The button values are in the provider's timezone, just like the appointment start date time.
                        $('.available-hour')
                            .removeClass('selected-hour')
                            .filter(
                                (index, availableHourEl) =>
                                    $(availableHourEl).data('value') ===
                                    moment(vars('appointment_data').start_datetime).format('HH:mm'),
                            )
                            .addClass('selected-hour');
                    } else {
                        // Set the first available hour as the default selection.
                        $('.available-hour:eq(0)').addClass('selected-hour');
                    }
                }

                if ($availableHours.find('.available-hour').length) {
                    $availableHours.prop('hidden', false);
                } else {
                    $availableHoursMessage.text(lang('no_available_hours')).prop('hidden', false);
                }

                $selectTime.show();
                App.Pages.Booking.updateConfirmFrame();
            })
            .fail(() => {
                if (isCurrentAvailableHoursRequest(requestId, serviceId, providerId, selectedDate, selectedTimezone)) {
                    clearAvailableHours();
                    setDatePickerAvailabilityLoading(false);
                    App.Utils.Message.show(lang('unexpected_issues'), lang('unexpected_issues_message'));
                }
            });
    }

    function isCurrentAvailableHoursRequest(requestId, serviceId, providerId, selectedDate, selectedTimezone) {
        const currentDate = App.Utils.UI.getDateTimePickerValue($selectDate);

        return (
            requestId === availableHoursRequestId &&
            String($selectService.val()) === String(serviceId) &&
            String($selectProvider.val()) === String(providerId) &&
            String($('#select-timezone').val()) === String(selectedTimezone) &&
            currentDate &&
            moment(currentDate).format('YYYY-MM-DD') === selectedDate
        );
    }

    /**
     * Register an appointment to the database.
     *
     * This method will make an ajax call to the appointments controller that will register
     * the appointment to the database.
     */
    function registerAppointment() {
        const $captchaText = $('.captcha-text');
        const $altchaPayload = $('#altcha-payload');
        const $altchaHint = $('#altcha-hint');

        // Validate CAPTCHA or ALTCHA
        if ($captchaText.length > 0) {
            $captchaText.removeClass('is-invalid');
            if ($captchaText.val() === '') {
                $captchaText.addClass('is-invalid');
                $captchaHint.text(lang('captcha_is_wrong')).fadeTo(400, 1);

                setTimeout(() => {
                    $captchaHint.fadeTo(400, 0);
                }, 3000);

                return;
            }
        }

        if ($altchaPayload.length > 0 && $altchaPayload.val() === '') {
            $altchaHint.text(lang('altcha_verification_failed')).fadeTo(400, 1);

            setTimeout(() => {
                $altchaHint.fadeTo(400, 0);
            }, 3000);

            return;
        }

        const formData = JSON.parse($('input[name="post_data"]').val());

        const data = {
            csrf_token: vars('csrf_token'),
            post_data: formData,
        };

        if ($captchaText.length > 0) {
            data.captcha = $captchaText.val();
        }

        if ($altchaPayload.length > 0 && $altchaPayload.val()) {
            data.altcha_payload = $altchaPayload.val();
        }

        if (vars('manage_mode')) {
            data.exclude_appointment_id = vars('appointment_data').id;
        }

        const url = App.Utils.Url.siteUrl('booking/register');

        const $layer = $('<div/>');

        $.ajax({
            url: url,
            method: 'post',
            data: data,
            dataType: 'json',
            beforeSend: () => {
                $layer.appendTo('body').css({
                    background: 'white',
                    position: 'fixed',
                    top: '0',
                    left: '0',
                    height: '100vh',
                    width: '100vw',
                    opacity: '0.5',
                });
            },
        })
            .done((response) => {
                if (response.captcha_verification === false) {
                    $captchaHint.text(lang('captcha_is_wrong')).fadeTo(400, 1);

                    setTimeout(() => {
                        $captchaHint.fadeTo(400, 0);
                    }, 3000);

                    $captchaTitle.find('button').trigger('click');

                    $captchaText.addClass('is-invalid');

                    return false;
                }

                if (response.altcha_verification === false) {
                    $altchaHint.text(lang('altcha_verification_failed')).fadeTo(400, 1);

                    setTimeout(() => {
                        $altchaHint.fadeTo(400, 0);
                    }, 3000);

                    // Reset ALTCHA widget
                    if (App.Utils.Altcha) {
                        App.Utils.Altcha.reset('altcha-widget');
                    }

                    return false;
                }

                window.location.href = App.Utils.Url.siteUrl('booking_confirmation/of/' + response.appointment_hash);
            })
            .fail(() => {
                $captchaTitle.find('button').trigger('click');
            })
            .always(() => {
                $layer.remove();
            });
    }

    /**
     * Get the unavailable dates of a provider.
     *
     * This method will fetch the unavailable dates of the selected provider and service and then it will
     * select the first available date (if any). It uses the "FrontendBookApi.getAvailableHours" method to
     * fetch the appointment* hours of the selected date.
     *
     * @param {Number} providerId The selected provider ID.
     * @param {Number} serviceId The selected service ID.
     * @param {String} selectedDateString Y-m-d value of the selected date.
     * @param {Number} [monthChangeStep] Whether to add or subtract months.
     * @param {Number} [requestId] Shared request ID for a multi-month availability search.
     * @param {Boolean} [preserveSelectedDate] Whether to retain a date selected during a pending month refresh.
     */
    function getUnavailableDates(
        providerId,
        serviceId,
        selectedDateString,
        monthChangeStep = 1,
        requestId = null,
        preserveSelectedDate = false,
    ) {
        if (requestId === null) {
            if (!providerId || !serviceId || !selectedDateString) {
                unavailableDatesRequestId++;
                availableHoursRequestId++;
                searchedMonthStart = undefined;
                searchedMonthCounter = 0;
                unavailableDatesBackup = [];
                selectedDateStringBackup = undefined;
                clearAvailableHours();
                setDatePickerAvailabilityLoading(false);

                return $.Deferred().resolve(false).promise();
            }

            requestId = ++unavailableDatesRequestId;
            searchedMonthStart = undefined;
            searchedMonthCounter = 0;
            unavailableDatesBackup = [];
            selectedDateStringBackup = undefined;
            availableHoursRequestId++;
            clearAvailableHours();
            setDatePickerAvailabilityLoading(true);
        } else if (!providerId || !serviceId || !selectedDateString) {
            return $.Deferred().resolve(false).promise();
        }

        const deferred = $.Deferred();

        const appointmentId = App.Pages.Booking.manageMode ? vars('appointment_data').id : null;

        const url = App.Utils.Url.siteUrl('booking/get_unavailable_dates');

        const data = {
            provider_id: providerId,
            service_id: serviceId,
            selected_date: encodeURIComponent(selectedDateString),
            csrf_token: vars('csrf_token'),
            manage_mode: Number(App.Pages.Booking.manageMode),
            appointment_id: appointmentId,
        };

        $.ajax({
            url: url,
            type: 'GET',
            data: data,
            dataType: 'json',
        })
            .done((response) => {
                if (!isCurrentUnavailableDatesRequest(requestId, providerId, serviceId)) {
                    deferred.resolve(false);
                    return;
                }

                // In case the current month has no availability, the app will try the next one or the one after in order to
                // find a date that has at least one slot

                if (response.is_month_unavailable) {
                    if (!searchedMonthStart) {
                        searchedMonthStart = selectedDateString;
                    }

                    if (searchedMonthCounter >= MONTH_SEARCH_LIMIT) {
                        // Need to mark the current month dates as unavailable
                        const selectedDateMoment = moment(searchedMonthStart);
                        const startOfMonthMoment = selectedDateMoment.clone().startOf('month');
                        const endOfMonthMoment = selectedDateMoment.clone().endOf('month');
                        const unavailableDates = [];

                        while (startOfMonthMoment.isSameOrBefore(endOfMonthMoment)) {
                            unavailableDates.push(startOfMonthMoment.format('YYYY-MM-DD'));
                            startOfMonthMoment.add(Math.abs(monthChangeStep), 'days'); // Move to the next day
                        }

                        unavailableDatesBackup = unavailableDates;
                        selectedDateStringBackup = searchedMonthStart;
                        applyUnavailableDates(unavailableDates, searchedMonthStart, true, preserveSelectedDate);
                        searchedMonthStart = undefined;
                        searchedMonthCounter = 0;
                        refreshAvailableHoursForCurrentDate()
                            .done(() => {
                                deferred.resolve(finishUnavailableDatesRequest(requestId, providerId, serviceId));
                            })
                            .fail((...args) => deferred.reject(...args));

                        return; // Stop searching
                    }

                    searchedMonthCounter++;

                    const selectedDateMoment = moment(selectedDateString);
                    selectedDateMoment.add(monthChangeStep, 'month');

                    const nextSelectedDate = selectedDateMoment.format('YYYY-MM-DD');
                    getUnavailableDates(
                        providerId,
                        serviceId,
                        nextSelectedDate,
                        monthChangeStep,
                        requestId,
                        preserveSelectedDate,
                    )
                        .done((result) => deferred.resolve(result))
                        .fail((...args) => deferred.reject(...args));

                    return;
                }

                unavailableDatesBackup = response;
                selectedDateStringBackup = selectedDateString;
                applyUnavailableDates(response, selectedDateString, true, preserveSelectedDate);
                refreshAvailableHoursForCurrentDate()
                    .done(() => {
                        deferred.resolve(finishUnavailableDatesRequest(requestId, providerId, serviceId));
                    })
                    .fail((...args) => deferred.reject(...args));
            })
            .fail((...args) => {
                if (isCurrentUnavailableDatesRequest(requestId, providerId, serviceId)) {
                    unavailableDatesBackup = [];
                    selectedDateStringBackup = undefined;
                    clearAvailableHours();
                    setDatePickerAvailabilityLoading(false);
                    App.Utils.Message.show(lang('unexpected_issues'), lang('unexpected_issues_message'));
                }

                deferred.reject(...args);
            });

        return deferred.promise();
    }

    function finishUnavailableDatesRequest(requestId, providerId, serviceId) {
        if (!isCurrentUnavailableDatesRequest(requestId, providerId, serviceId)) {
            return false;
        }

        setDatePickerAvailabilityLoading(false);

        return true;
    }

    function isCurrentUnavailableDatesRequest(requestId, providerId, serviceId) {
        return (
            requestId === unavailableDatesRequestId &&
            String($selectProvider.val()) === String(providerId) &&
            String($selectService.val()) === String(serviceId)
        );
    }

    function refreshAvailableHoursForCurrentDate() {
        const selectedDate = App.Utils.UI.getDateTimePickerValue($selectDate);

        if (selectedDate) {
            return getAvailableHours(moment(selectedDate).format('YYYY-MM-DD'));
        }

        return $.Deferred().resolve().promise();
    }

    function applyPreviousUnavailableDates() {
        if (!unavailableDatesBackup || !selectedDateStringBackup) {
            return;
        }

        applyUnavailableDates(unavailableDatesBackup, selectedDateStringBackup);
    }

    function applyUnavailableDates(unavailableDates, selectedDateString, setDate, preserveSelectedDate = false) {
        setDate = setDate || false;
        unavailableDatesBackup = unavailableDates;
        selectedDateStringBackup = selectedDateString;

        // Select first enabled date.
        const selectedDateMoment = moment(selectedDateString);
        const selectedDate = selectedDateMoment.toDate();
        const numberOfDays = selectedDateMoment.daysInMonth();
        const datePicker = $selectDate[0]._flatpickr;

        // Grey out unavailable dates.
        datePicker.set(
            'disable',
            unavailableDates.map((unavailableDate) => new Date(unavailableDate + 'T00:00')),
        );

        if (setDate && !vars('manage_mode')) {
            const currentDate = App.Utils.UI.getDateTimePickerValue($selectDate);
            const currentDateString = currentDate ? moment(currentDate).format('YYYY-MM-DD') : null;
            const keepCurrentDate =
                preserveSelectedDate &&
                currentDateString &&
                moment(currentDate).format('YYYY-MM') === selectedDateMoment.format('YYYY-MM') &&
                !unavailableDates.includes(currentDateString);

            if (!keepCurrentDate) {
                let firstAvailableDate;

                for (let i = 1; i <= numberOfDays; i++) {
                    const currentMonthDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), i);

                    if (unavailableDates.indexOf(moment(currentMonthDate).format('YYYY-MM-DD')) === -1) {
                        firstAvailableDate = currentMonthDate;
                        break;
                    }
                }

                if (firstAvailableDate) {
                    datePicker.setDate(firstAvailableDate, false);
                } else {
                    datePicker.clear(false);
                    clearAvailableHours();
                    $availableHoursMessage.text(lang('no_available_hours')).prop('hidden', false);
                    $selectTime.show();
                }
            }
        }

        const dateQueryParam = preserveSelectedDate ? null : App.Utils.Url.queryParam('date');

        if (dateQueryParam) {
            const dateQueryParamMoment = moment(dateQueryParam);

            if (
                dateQueryParamMoment.isValid() &&
                !unavailableDates.includes(dateQueryParam) &&
                dateQueryParamMoment.format('YYYY-MM') === selectedDateMoment.format('YYYY-MM')
            ) {
                datePicker.setDate(dateQueryParamMoment.toDate(), false);
            }
        }

        if (datePicker.calendarContainer.classList.contains('availability-loading')) {
            setDatePickerAvailabilityLoading(true);
        }

        searchedMonthStart = undefined;
        searchedMonthCounter = 0;
    }

    /**
     * Delete personal information.
     *
     * @param {Number} customerToken Customer unique token.
     */
    function deletePersonalInformation(customerToken) {
        const url = App.Utils.Url.siteUrl('privacy/delete_personal_information');

        const data = {
            csrf_token: vars('csrf_token'),
            customer_token: customerToken,
        };

        $.post(url, data).done(() => {
            window.location.href = vars('base_url');
        });
    }

    return {
        registerAppointment,
        getAvailableHours,
        getUnavailableDates,
        invalidateAvailabilityRequests,
        applyPreviousUnavailableDates,
        deletePersonalInformation,
    };
})();
