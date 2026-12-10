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
 * Booking page.
 *
 * This module implements the functionality of the booking page
 *
 * Old Name: FrontendBook
 */
App.Pages.Booking = (function () {
    const $selectDate = $('#select-date');
    const $selectTime = $('#select-time');
    const $selectService = $('#select-service');
    const $selectProvider = $('#select-provider');
    const $selectTimezone = $('#select-timezone');
    const $firstName = $('#first-name');
    const $lastName = $('#last-name');
    const $email = $('#email');
    const $phoneNumber = $('#phone-number');
    const $address = $('#address');
    const $city = $('#city');
    const $zipCode = $('#zip-code');
    const $notes = $('#notes');
    const $allowMarketing = $('#allow-marketing');
    const $captchaTitle = $('.captcha-title');
    const $availableHours = $('#available-hours');
    const $availableHoursMessage = $('#available-hours-message');
    const $bookAppointmentSubmit = $('#book-appointment-submit');
    const $customField1 = $('#custom-field-1');
    const $customField2 = $('#custom-field-2');
    const $customField3 = $('#custom-field-3');
    const $customField4 = $('#custom-field-4');
    const $customField5 = $('#custom-field-5');
    const $displayBookingSelection = $('.display-booking-selection');
    const $rememberMe = $('#remember-me');
    const tippy = window.tippy;
    const moment = window.moment;

    const STORAGE_KEY = 'EasyAppointments.CustomerInfo';
    const AVAILABILITY_REFRESH_DEBOUNCE_MS = 500;

    /**
     * Determines the functionality of the page.
     *
     * @type {Boolean}
     */
    let manageMode = vars('manage_mode') || false;
    let applyingAppointmentData = false;
    let availabilityRefreshTimeout;
    let lastDisplayedMonthMoment;
    let availabilityMonthRefreshContext;
    let availabilityMonthRefreshRequestId = 0;
    let hasManuallySelectedDate = false;

    function cancelPendingAvailabilityRefresh() {
        if (availabilityRefreshTimeout !== undefined) {
            clearTimeout(availabilityRefreshTimeout);
            availabilityRefreshTimeout = undefined;
        }

        const datePicker = $selectDate[0]._flatpickr;

        if (datePicker) {
            datePicker.calendarContainer.classList.remove('availability-pending');

            if (!datePicker.calendarContainer.classList.contains('availability-loading')) {
                datePicker.calendarContainer.removeAttribute('aria-busy');
            }
        }
    }

    function scheduleAvailabilityRefreshForDisplayedMonth(instance) {
        const displayedMonthMoment = getDisplayedMonthMoment(instance);

        if (lastDisplayedMonthMoment && displayedMonthMoment.isSame(lastDisplayedMonthMoment, 'month')) {
            return;
        }

        cancelPendingAvailabilityRefresh();
        App.Http.Booking.invalidateAvailabilityRequests();

        const refreshContext = {
            monthChangeStep:
                lastDisplayedMonthMoment && displayedMonthMoment.isBefore(lastDisplayedMonthMoment, 'month') ? -1 : 1,
            preserveSelectedDate: hasManuallySelectedDate,
            displayedMonthMoment: displayedMonthMoment.clone(),
        };

        availabilityMonthRefreshRequestId++;
        availabilityMonthRefreshContext = refreshContext;
        lastDisplayedMonthMoment = displayedMonthMoment.clone();

        const calendarContainer = instance.calendarContainer;
        calendarContainer.classList.add('availability-pending');
        calendarContainer.setAttribute('aria-busy', 'true');

        availabilityRefreshTimeout = setTimeout(() => {
            if (availabilityMonthRefreshContext !== refreshContext) {
                return;
            }

            availabilityRefreshTimeout = undefined;
            calendarContainer.classList.remove('availability-pending');

            if (!calendarContainer.classList.contains('availability-loading')) {
                calendarContainer.removeAttribute('aria-busy');
            }

            refreshAvailabilityForDisplayedMonth(refreshContext);
        }, AVAILABILITY_REFRESH_DEBOUNCE_MS);
    }

    function getDisplayedMonthMoment(instance) {
        return moment(
            instance.currentYearElement.value +
                '-' +
                String(Number(instance.monthsDropdownContainer.value) + 1).padStart(2, '0') +
                '-01',
        );
    }

    function refreshAvailabilityForDisplayedMonth(refreshContext) {
        const serviceId = $selectService.val();
        const providerId = $selectProvider.val();

        if (!serviceId || !providerId) {
            return;
        }

        const displayedMonthMoment = refreshContext.displayedMonthMoment;
        const requestId = ++availabilityMonthRefreshRequestId;
        availabilityMonthRefreshContext = refreshContext;

        App.Http.Booking.getUnavailableDates(
            providerId,
            serviceId,
            displayedMonthMoment.format('YYYY-MM-DD'),
            refreshContext.monthChangeStep,
            null,
            refreshContext.preserveSelectedDate,
        ).always(() => {
            if (availabilityMonthRefreshRequestId === requestId) {
                availabilityMonthRefreshContext = undefined;
            }
        });
    }

    function parseServiceDuration(value) {
        if (typeof value !== 'string' || !/^\d+(?:\.\d+)?$/.test(value)) {
            return null;
        }

        const duration = Number(value);

        return Number.isFinite(duration) ? duration : null;
    }

    function getServiceIdFromQueryParams() {
        const queryParams = new URLSearchParams(window.location.search);
        const durationValues = queryParams.getAll('d');
        const duration = durationValues.length === 1 ? parseServiceDuration(durationValues[0]) : null;
        const campaignValues = queryParams.getAll('campaign');
        const shortCampaignValues = queryParams.getAll('c');
        let campaignLocation = null;

        if (campaignValues.length === 1 && campaignValues[0] !== '') {
            campaignLocation = campaignValues[0];
        } else if (campaignValues.length === 0 || (campaignValues.length === 1 && campaignValues[0] === '')) {
            if (shortCampaignValues.length === 1 && shortCampaignValues[0] !== '') {
                campaignLocation = shortCampaignValues[0];
            }
        }

        const durationMatches =
            duration === null
                ? []
                : $('#booking-service-cards .booking-service-card')
                      .toArray()
                      .filter((serviceCard) => parseServiceDuration(serviceCard.dataset.duration) === duration);

        const locationMatches =
            campaignLocation === null
                ? []
                : $selectService
                      .find('option')
                      .toArray()
                      .filter(
                          (serviceOption) =>
                              serviceOption.dataset.linkOnly === 'true' &&
                              serviceOption.dataset.location === campaignLocation,
                      );

        const durationServiceId =
            durationMatches.length === 1 ? (durationMatches[0].dataset.serviceId ?? null) : null;
        const campaignServiceId =
            locationMatches.length === 1 ? (locationMatches[0].dataset.serviceId ?? null) : null;

        if (durationServiceId !== null && campaignServiceId !== null && durationServiceId !== campaignServiceId) {
            return null;
        }

        return campaignServiceId ?? durationServiceId;
    }

    /**
     * Initialize the module.
     */
    function initialize() {
        if (Boolean(Number(vars('display_cookie_notice'))) && window?.cookieconsent) {
            cookieconsent.initialise({
                palette: {
                    popup: {
                        background: '#ffffffbd',
                        text: '#666666',
                    },
                    button: {
                        background: '#429a82',
                        text: '#ffffff',
                    },
                },
                content: {
                    message: lang('website_using_cookies_to_ensure_best_experience'),
                    dismiss: 'OK',
                },
            });

            const $cookieNoticeLink = $('.cc-link');

            $cookieNoticeLink.replaceWith(
                $('<a/>', {
                    'data-bs-toggle': 'modal',
                    'data-bs-target': '#cookie-notice-modal',
                    'href': '#',
                    'class': 'cc-link',
                    'text': $cookieNoticeLink.text(),
                }),
            );
        }

        manageMode = vars('manage_mode');
        $('#step-4').removeClass('d-inline-block').addClass('d-none');

        // Initialize page's components (tooltips, date pickers etc).
        tippy('[data-tippy-content]');

        App.Utils.UI.initializeDatePicker($selectDate, {
            inline: true,
            minDate: moment().subtract(1, 'day').set({hours: 23, minutes: 59, seconds: 59}).toDate(),
            maxDate: moment().add(vars('future_booking_limit'), 'days').toDate(),
            onChange: (selectedDates) => {
                if (applyingAppointmentData || !selectedDates[0]) {
                    return;
                }

                hasManuallySelectedDate = true;

                const hasPendingAvailabilityRefresh = availabilityRefreshTimeout !== undefined;
                const currentRefreshContext = availabilityMonthRefreshContext;
                const selectedMonthMoment = moment(selectedDates[0]).startOf('month');
                const displayedMonthChanged =
                    !lastDisplayedMonthMoment || !selectedMonthMoment.isSame(lastDisplayedMonthMoment, 'month');
                let monthChangeStep = currentRefreshContext ? currentRefreshContext.monthChangeStep : 1;

                if (displayedMonthChanged) {
                    monthChangeStep =
                        lastDisplayedMonthMoment && selectedMonthMoment.isBefore(lastDisplayedMonthMoment, 'month')
                            ? -1
                            : 1;
                    lastDisplayedMonthMoment = selectedMonthMoment.clone();
                }

                cancelPendingAvailabilityRefresh();
                clearTimeSelection();

                if ($selectService.val() && $selectProvider.val()) {
                    if (hasPendingAvailabilityRefresh || currentRefreshContext || displayedMonthChanged) {
                        refreshAvailabilityForDisplayedMonth({
                            monthChangeStep,
                            preserveSelectedDate: true,
                            displayedMonthMoment: selectedMonthMoment.clone(),
                        });
                    } else {
                        App.Http.Booking.getAvailableHours(moment(selectedDates[0]).format('YYYY-MM-DD'));
                    }
                }

                App.Pages.Booking.updateConfirmFrame();
            },

            onMonthChange: (selectedDates, dateStr, instance) => scheduleAvailabilityRefreshForDisplayedMonth(instance),
            onYearChange: (selectedDates, dateStr, instance) => scheduleAvailabilityRefreshForDisplayedMonth(instance),
        });

        $selectDate[0]._flatpickr.setDate(new Date(), false);
        lastDisplayedMonthMoment = moment(App.Utils.UI.getDateTimePickerValue($selectDate)).startOf('month');

        if (manageMode) {
            $('#select-timezone-container').prop('hidden', false);
        } else {
            $selectTimezone.val('UTC');
            $('#select-timezone-container').prop('hidden', true);
        }

        // Bind the event handlers (might not be necessary every time we use this class).
        addEventListeners();

        optimizeContactInfoDisplay();

        const serviceOptionCount = $selectService.find('option').length;

        if (serviceOptionCount === 2) {
            $selectService.find('option[value=""]').remove();
            const firstServiceId = $selectService.find('option:first').attr('value');
            $selectService.val(firstServiceId);
        }

        // If the manage mode is true, the appointment data should be loaded by default.
        if (manageMode) {
            $('#steps').removeClass('d-block d-md-inline-block').addClass('d-none');
            applyAppointmentData(vars('appointment_data'), vars('provider_data'), vars('customer_data'));

            $('#wizard-frame-1')
                .css({
                    'visibility': 'visible',
                    'display': 'none',
                });
        } else {
            // Check if a specific service was selected (via URL parameter).
            const selectedServiceId = App.Utils.Url.queryParam('service');
            const selectedServiceExists = $selectService
                .find('option')
                .toArray()
                .some((serviceOption) => serviceOption.value === selectedServiceId);
            let selectedByCustomLink = false;

            if (selectedServiceId && selectedServiceExists) {
                $selectService.val(selectedServiceId);
            } else {
                const linkedServiceId = getServiceIdFromQueryParams();

                if (linkedServiceId !== null) {
                    $selectService.val(linkedServiceId);
                    selectedByCustomLink = true;
                }
            }

            $selectService.trigger('change'); // Load the available hours.

            // Check if a specific provider was selected.
            const selectedProviderId = App.Utils.Url.queryParam('provider');
            const selectedProviderExists = $selectProvider
                .find('option')
                .toArray()
                .some((providerOption) => providerOption.value === selectedProviderId);

            if (selectedProviderId && !selectedProviderExists && !selectedByCustomLink) {
                // Select a service of this provider in order to make the provider available in the select box.
                for (const index in vars('available_providers')) {
                    const provider = vars('available_providers')[index];

                    if (Number(provider.id) === Number(selectedProviderId) && provider.services.length > 0) {
                        $selectService.val(provider.services[0]).trigger('change');
                    }
                }
            }

            const selectedProviderOptionExists = $selectProvider
                .find('option')
                .toArray()
                .some((providerOption) => providerOption.value === selectedProviderId);

            if (selectedProviderId && selectedProviderOptionExists) {
                $selectProvider.val(selectedProviderId).trigger('change');
            }

            if (selectedByCustomLink) {
                $('#wizard-frame-1')
                    .css({
                        'visibility': 'visible',
                        'display': 'none',
                    })
                    .fadeIn(() => $('#button-next-1').trigger('click'));
            } else if (
                (selectedServiceId && selectedProviderId) ||
                (vars('available_services').length === 1 && vars('available_providers').length === 1)
            ) {
                if (!selectedServiceId) {
                    $selectService.val(vars('available_services')[0].id).trigger('change');
                }

                if (!selectedProviderId) {
                    $selectProvider.val(vars('available_providers')[0].id).trigger('change');
                }

                $('.active-step').removeClass('active-step');
                $('#step-2').addClass('active-step');
                $('#wizard-frame-1').hide();
                $('#wizard-frame-2').fadeIn();

                $selectService.closest('.wizard-frame').find('.button-next').trigger('click');

                $('#step-1').hide().removeClass('d-inline-block');

                $(document).find('.button-back:first').css('visibility', 'hidden');

                $('#steps .book-step:visible').each((index, bookStepEl) =>
                    $(bookStepEl)
                        .find('strong')
                        .text(index + 1),
                );
            } else {
                $('#wizard-frame-1')
                    .css({
                        'visibility': 'visible',
                        'display': 'none',
                    })
                    .fadeIn();
            }

            prefillFromQueryParam('#first-name', 'first_name');
            prefillFromQueryParam('#last-name', 'last_name');
            prefillFromQueryParam('#email', 'email');
            prefillFromQueryParam('#phone-number', 'phone');
            prefillFromQueryParam('#address', 'address');
            prefillFromQueryParam('#city', 'city');
            prefillFromQueryParam('#zip-code', 'zip');

            // Initialize remember me after prefilling from query params
            initializeRememberMe();
        }
    }

    function prefillFromQueryParam(field, param) {
        const $target = $(field);

        if (!$target.length) {
            return;
        }

        $target.val(App.Utils.Url.queryParam(param));
    }

    /**
     * Remove empty columns and center elements if needed.
     */
    function optimizeContactInfoDisplay() {
        // If a column has only one control shown then move the control to the other column.

        const $firstCol = $('#wizard-frame-3 .field-col:first');
        const $firstColControls = $firstCol.find('.form-control');
        const $secondCol = $('#wizard-frame-3 .field-col:last');
        const $secondColControls = $secondCol.find('.form-control');

        if ($firstColControls.length === 1 && $secondColControls.length > 1) {
            $firstColControls.each((index, controlEl) => {
                $(controlEl).parent().insertBefore($secondColControls.first().parent());
            });
        }

        if ($secondColControls.length === 1 && $firstColControls.length > 1) {
            $secondColControls.each((index, controlEl) => {
                $(controlEl).parent().insertAfter($firstColControls.last().parent());
            });
        }

        // Hide columns that do not have any controls displayed.

        const $fieldCols = $(document).find('#wizard-frame-3 .field-col');

        $fieldCols.each((index, fieldColEl) => {
            const $fieldCol = $(fieldColEl);

            if (!$fieldCol.find('.form-control').length) {
                $fieldCol.hide();
            }
        });
    }

    /**
     * Remove the missing service / provider selection prompt of the first step.
     */
    function clearServiceAndProviderPrompt() {
        $('#select-service-prompt').remove();

        $selectService.removeClass('is-invalid');

        $selectProvider.removeClass('is-invalid');
    }

    function clearTimeSelection() {
        $selectTime.hide();
        $availableHours.empty();
        $availableHoursMessage.empty().prop('hidden', true);
        $('#select-hour-prompt').remove();
    }

    function refreshAvailability() {
        const hasPendingAvailabilityRefresh = availabilityRefreshTimeout !== undefined;
        const currentRefreshContext = availabilityMonthRefreshContext;

        cancelPendingAvailabilityRefresh();

        const serviceId = $selectService.val();
        const providerId = $selectProvider.val();
        const selectedDate = App.Utils.UI.getDateTimePickerValue($selectDate);

        clearTimeSelection();
        App.Pages.Booking.updateConfirmFrame();

        if (!serviceId || !providerId) {
            availabilityMonthRefreshRequestId++;
            App.Http.Booking.getUnavailableDates(providerId, serviceId, selectedDate);
            return;
        }

        if (hasPendingAvailabilityRefresh || currentRefreshContext) {
            refreshAvailabilityForDisplayedMonth({
                monthChangeStep: currentRefreshContext ? currentRefreshContext.monthChangeStep : 1,
                preserveSelectedDate:
                    hasManuallySelectedDate ||
                    (currentRefreshContext ? currentRefreshContext.preserveSelectedDate : false),
                displayedMonthMoment: currentRefreshContext
                    ? currentRefreshContext.displayedMonthMoment.clone()
                    : getDisplayedMonthMoment($selectDate[0]._flatpickr),
            });
            return;
        }

        if (!selectedDate) {
            availabilityMonthRefreshRequestId++;
            availabilityMonthRefreshContext = undefined;
            App.Http.Booking.getUnavailableDates(providerId, serviceId, selectedDate);
            return;
        }

        App.Http.Booking.getUnavailableDates(
            providerId,
            serviceId,
            moment(selectedDate).format('YYYY-MM-DD'),
            1,
            null,
            hasManuallySelectedDate,
        );
    }

    /**
     * Add the page event listeners.
     */
    function addEventListeners() {
        $(document).on('formDataUpdated', updateBookingSummary);

        $('#wizard-frame-3').on('input change', '.field-col :input', () => {
            App.Pages.Booking.updateConfirmFrame();
        });

        /**
         * Event: Timezone "Changed"
         */
        $selectTimezone.on('change', () => {
            const date = App.Utils.UI.getDateTimePickerValue($selectDate);

            if (!date) {
                return;
            }

            clearTimeSelection();
            App.Http.Booking.getAvailableHours(moment(date).format('YYYY-MM-DD'));

            App.Pages.Booking.updateConfirmFrame();
        });

        /**
         * Event: Selected Provider "Changed"
         *
         * Whenever the provider changes the available appointment date - time periods must be updated.
         */
        $selectProvider.on('change', () => {
            clearServiceAndProviderPrompt();

            App.Pages.Booking.updateConfirmFrame();

            if (!applyingAppointmentData) {
                refreshAvailability();
            }
        });

        $('#booking-service-cards').on('click', '.booking-service-card', (event) => {
            const serviceId = event.currentTarget.dataset.serviceId;

            $selectService.val(serviceId).trigger('change');
            $('#button-next-1').trigger('click');
        });

        /**
         * Event: Selected Service "Changed"
         *
         * When the user clicks on a service, its available providers should
         * become visible.
         */
        $selectService.on('change', (event) => {
            clearServiceAndProviderPrompt();

            const $target = $(event.target);
            const serviceId = $selectService.val();
            const previousProviderId = $selectProvider.val();
            const $serviceCards = $('#booking-service-cards .booking-service-card');
            let eligibleProviderCount = 0;
            let eligibleProviderId = null;

            clearTimeSelection();

            $serviceCards.removeClass('selected').attr('aria-pressed', 'false');
            $serviceCards
                .filter((index, serviceCard) => serviceCard.dataset.serviceId === String(serviceId ?? ''))
                .first()
                .addClass('selected')
                .attr('aria-pressed', 'true');

            $selectProvider.parent().prop('hidden', !Boolean(serviceId));

            $selectProvider.empty();

            $selectProvider.append(new Option(lang('please_select'), ''));

            let previousProviderCanServe = false;

            vars('available_providers').forEach((provider) => {
                // If the current provider is able to provide the selected service, add him to the list box.
                const canServeService =
                    provider.services.filter((providerServiceId) => Number(providerServiceId) === Number(serviceId))
                        .length > 0;

                if (canServeService) {
                    $selectProvider.append(new Option(provider.first_name + ' ' + provider.last_name, provider.id));
                    eligibleProviderCount++;
                    eligibleProviderId = provider.id;

                    if (String(provider.id) === String(previousProviderId)) {
                        previousProviderCanServe = true;
                    }
                }
            });

            const providerOptionCount = $selectProvider.find('option').length;

            // Remove the "Please Select" option, if there is only one provider available

            if (providerOptionCount === 2) {
                $selectProvider.find('option[value=""]').remove();
            }

            // Add the "Any Provider" entry

            if (providerOptionCount > 2 && Boolean(Number(vars('display_any_provider')))) {
                $(new Option(lang('any_provider'), 'any-provider')).insertAfter($selectProvider.find('option:first'));
            }

            if (eligibleProviderCount === 1) {
                $selectProvider.val(eligibleProviderId);
            } else {
                // Restore previous provider selection if they can serve the new service
                if (previousProviderId && previousProviderCanServe) {
                    $selectProvider.val(previousProviderId);
                } else if (
                    previousProviderId === 'any-provider' &&
                    providerOptionCount > 2 &&
                    Boolean(Number(vars('display_any_provider')))
                ) {
                    $selectProvider.val('any-provider');
                }
            }

            $selectProvider.parent().prop('hidden', !Boolean(serviceId) || eligibleProviderCount === 1);

            if ($selectProvider.val()) {
                $selectProvider.trigger('change');
            } else if (!applyingAppointmentData) {
                refreshAvailability();
            } else {
                App.Pages.Booking.updateConfirmFrame();
            }

            App.Pages.Booking.updateServiceDescription(serviceId);
        });

        /**
         * Event: Next Step Button "Clicked"
         *
         * This handler is triggered every time the user pressed the "next" button on the book wizard.
         * Some special tasks might be performed, depending on the current wizard step.
         */
        $('.button-next').on('click', (event) => {
            const $target = $(event.currentTarget);

            // If we are on the first step and there is no provider selected do not continue with the next step.
            if ($target.attr('data-step_index') === '1' && !$selectProvider.val()) {
                if (!$selectService.val()) {
                    $selectService.addClass('is-invalid');
                } else {
                    $selectProvider.addClass('is-invalid');
                }

                if (!$('#select-service-prompt').length) {
                    $('<div/>', {
                        'id': 'select-service-prompt',
                        'class': 'text-danger mb-4',
                        'text': lang('service_and_provider_missing'),
                    }).appendTo('#wizard-frame-1 .frame-content .col');
                }

                return;
            }

            // If we are on the 2nd tab then the user should have an appointment hour selected.
            if ($target.attr('data-step_index') === '2') {
                if (!$('.selected-hour').length) {
                    if (!$('#select-hour-prompt').length) {
                        $('<div/>', {
                            'id': 'select-hour-prompt',
                            'class': 'text-danger mb-4',
                            'text': lang('appointment_hour_missing'),
                        }).prependTo('#available-hours');
                    }
                    return;
                }
            }

            // Display the next step tab (uses jquery animation effect).
            const nextTabIndex = parseInt($target.attr('data-step_index')) + 1;

            // Update step indicator immediately
            $('.active-step').removeClass('active-step');
            $('#step-' + nextTabIndex).addClass('active-step');

            $target
                .parents()
                .eq(1)
                .fadeOut(() => {
                    $('#wizard-frame-' + nextTabIndex).fadeIn(() => {
                        if (nextTabIndex === 3 && $('#altcha-widget').length && App.Utils.Altcha) {
                            App.Utils.Altcha.initialize('altcha-widget');
                        }
                    });
                });

            // Scroll to the top of the page. On a small screen, especially on a mobile device, this is very useful.
            const scrollingElement = document.scrollingElement || document.body;
            if (window.innerHeight < scrollingElement.scrollHeight) {
                scrollingElement.scrollTop = 0;
            }
        });

        /**
         * Event: Back Step Button "Clicked"
         *
         * This handler is triggered every time the user pressed the "back" button on the
         * book wizard.
         */
        $('.button-back').on('click', (event) => {
            const prevTabIndex = parseInt($(event.currentTarget).attr('data-step_index')) - 1;

            // Update step indicator immediately
            $('.active-step').removeClass('active-step');
            $('#step-' + prevTabIndex).addClass('active-step');

            $(event.currentTarget)
                .parents()
                .eq(1)
                .fadeOut(() => {
                    $('#wizard-frame-' + prevTabIndex).fadeIn();
                });
        });

        /**
         * Event: Available Hour "Click"
         *
         * Triggered whenever the user clicks on an available hour for his appointment.
         */
        $availableHours.on('click', '.available-hour', (event) => {
            $availableHours.find('.selected-hour').removeClass('selected-hour');
            $(event.currentTarget).addClass('selected-hour');
            App.Pages.Booking.updateConfirmFrame();
            $('#button-next-2').trigger('click');
        });

        if (manageMode) {
            /**
             * Event: Cancel Appointment Button "Click"
             *
             * When the user clicks the "Cancel" button this form is going to be submitted. We need
             * the user to confirm this action because once the appointment is cancelled, it will be
             * deleted from the database.
             *
             * @param {jQuery.Event} event
             */
            $('#cancel-appointment').on('click', () => {
                const $cancelAppointmentForm = $('#cancel-appointment-form');

                let $cancellationReason;

                const buttons = [
                    {
                        text: lang('close'),
                        click: (event, messageModal) => {
                            messageModal.hide();
                        },
                    },
                    {
                        text: lang('confirm'),
                        click: () => {
                            if ($cancellationReason.val() === '') {
                                $cancellationReason.css('border', '2px solid #DC3545');
                                return;
                            }
                            $cancelAppointmentForm.find('#hidden-cancellation-reason').val($cancellationReason.val());
                            $cancelAppointmentForm.submit();
                        },
                    },
                ];

                App.Utils.Message.show(
                    lang('cancel_appointment_title'),
                    lang('write_appointment_removal_reason'),
                    buttons,
                );

                $cancellationReason = $('<textarea/>', {
                    'class': 'form-control mt-2',
                    'id': 'cancellation-reason',
                    'rows': '3',
                    'css': {
                        'width': '100%',
                    },
                }).appendTo('#message-modal .modal-body');

                return false;
            });

            $('#edit-appointment').on('click', () => {
                $('#cancel-appointment-frame').removeClass('d-flex').addClass('d-none');
                $('#steps').removeClass('d-none').addClass('d-block d-md-inline-block');
                $('#wizard-frame-1').css('visibility', 'visible').fadeIn();
            });
        }

        /**
         * Event: Book Appointment Form "Submit"
         *
         * Before the form is submitted to the server we need to make sure that in the meantime the selected appointment
         * date/time wasn't reserved by another customer or event.
         *
         * @param {jQuery.Event} event
         */
        $bookAppointmentSubmit.on('click', () => {
            if (!App.Pages.Booking.validateCustomerForm()) {
                return;
            }

            App.Pages.Booking.updateConfirmFrame();

            const $acceptToTermsAndConditions = $('#accept-to-terms-and-conditions');

            $acceptToTermsAndConditions.removeClass('is-invalid');

            if ($acceptToTermsAndConditions.length && !$acceptToTermsAndConditions.prop('checked')) {
                $acceptToTermsAndConditions.addClass('is-invalid');
                return;
            }

            const $acceptToPrivacyPolicy = $('#accept-to-privacy-policy');

            $acceptToPrivacyPolicy.removeClass('is-invalid');

            if ($acceptToPrivacyPolicy.length && !$acceptToPrivacyPolicy.prop('checked')) {
                $acceptToPrivacyPolicy.addClass('is-invalid');
                return;
            }

            App.Http.Booking.registerAppointment();
        });

        /**
         * Event: Refresh captcha image.
         */
        $captchaTitle.on('click', 'button', () => {
            $('.captcha-image').attr('src', App.Utils.Url.siteUrl('captcha?' + Date.now()));
        });

        $selectDate.on('mousedown', '.ui-datepicker-calendar td', () => {
            setTimeout(() => {
                App.Http.Booking.applyPreviousUnavailableDates();
            }, 300);
        });
    }

    /**
     * This function validates the customer's data input. The user cannot continue without passing all the validation
     * checks.
     *
     * @return {Boolean} Returns the validation result.
     */
    function validateCustomerForm() {
        $('#wizard-frame-3 .is-invalid').removeClass('is-invalid');
        $('#wizard-frame-3 label.text-danger').removeClass('text-danger');

        // Validate required fields.
        let missingRequiredField = false;

        $('#wizard-frame-3 .required')
            .not('#accept-to-terms-and-conditions, #accept-to-privacy-policy')
            .each((index, requiredField) => {
                if (!$(requiredField).val()) {
                    $(requiredField).addClass('is-invalid');
                    missingRequiredField = true;
                }
            });

        if (missingRequiredField) {
            $('#form-message').text(lang('fields_are_required'));
            return false;
        }

        // Validate email address.
        if ($email.val() && !App.Utils.Validation.email($email.val())) {
            $email.addClass('is-invalid');
            $('#form-message').text(lang('invalid_email'));
            return false;
        }

        // Validate phone number.
        const phoneNumber = $phoneNumber.val();

        if (phoneNumber && !App.Utils.Validation.phone(phoneNumber)) {
            $phoneNumber.addClass('is-invalid');
            $('#form-message').text(lang('invalid_phone'));
            return false;
        }

        return true;
    }

    /**
     * Every time this function is executed, it updates the confirmation page with the latest
     * customer settings and input for the appointment booking.
     */
    function updateBookingSummary() {
        const serviceId = $selectService.val();
        const service = vars('available_services').find(
            (availableService) => Number(availableService.id) === Number(serviceId),
        );
        const selectedDateObject = App.Utils.UI.getDateTimePickerValue($selectDate);
        const selectedHour = $availableHours.find('.selected-hour').text();

        if (!service || !selectedDateObject || !selectedHour) {
            $('.booking-summary').empty().prop('hidden', true);
            return;
        }

        const selectedDate = moment(selectedDateObject).format('YYYY-MM-DD');
        const formattedDate = App.Utils.Date.format(
            selectedDate,
            vars('date_format'),
            vars('time_format'),
            false,
        );

        $('.booking-summary').each((index, summary) => {
            const $summary = $(summary).empty();

            $('<div/>', {
                'class': 'fw-semibold',
                'text': service.name,
            }).appendTo($summary);

            $('<div/>', {
                'class': 'text-muted',
                'text': `${formattedDate} ${selectedHour}`,
            }).appendTo($summary);

            $summary.prop('hidden', false);
        });
    }

    function updateConfirmFrame() {
        const serviceId = $selectService.val();
        const providerId = $selectProvider.val();

        $displayBookingSelection.text(`${lang('service')} │ ${lang('provider')}`); // Notice: "│" is a custom ASCII char

        const serviceOptionText = serviceId ? $selectService.find('option:selected').text() : lang('service');
        const providerOptionText = providerId ? $selectProvider.find('option:selected').text() : lang('provider');

        if (serviceId || providerId) {
            $displayBookingSelection.text(`${serviceOptionText} │ ${providerOptionText}`);
        }

        if (!$availableHours.find('.selected-hour').text()) {
            $(document).trigger('formDataUpdated');
            return; // No time is selected, skip the rest of this function...
        }

        // Render the appointment details

        const service = vars('available_services').find(
            (availableService) => Number(availableService.id) === Number(serviceId),
        );

        if (!service) {
            $(document).trigger('formDataUpdated');
            return; // Service was not found
        }

        const selectedDateObject = App.Utils.UI.getDateTimePickerValue($selectDate);
        const selectedDateMoment = moment(selectedDateObject);
        const selectedDate = selectedDateMoment.format('YYYY-MM-DD');
        const selectedTime = $availableHours.find('.selected-hour').text();

        let formattedSelectedDate = '';

        if (selectedDateObject) {
            formattedSelectedDate =
                App.Utils.Date.format(selectedDate, vars('date_format'), vars('time_format'), false) +
                ' ' +
                selectedTime;
        }

        const timezoneOptionText = $selectTimezone.find('option:selected').text();

        $('#appointment-details').html(`
            <div>
                <div class="mb-2 fw-bold fs-3">
                    ${App.Utils.String.escapeHtml(serviceOptionText)}
                </div> 
                <div class="mb-2 fw-bold text-muted">
                    ${App.Utils.String.escapeHtml(providerOptionText)}
                </div>
                <div class="mb-2">
                    <i class="fas fa-calendar-day me-2"></i>
                    ${formattedSelectedDate}
                </div> 
                <div class="mb-2">
                    <i class="fas fa-clock me-2"></i>
                    ${service.duration} ${lang('minutes')}
                </div>
                <div class="mb-2">
                    <i class="fas fa-globe me-2"></i>
                    ${App.Utils.String.escapeHtml(timezoneOptionText)}
                </div> 
                <div class="mb-2" ${!Number(service.price) ? 'hidden' : ''}>
                    <i class="fas fa-cash-register me-2"></i>
                    ${Number(service.price).toFixed(2)} ${App.Utils.String.escapeHtml(service.currency)}
                </div>
            </div>     
        `);

        // Render the customer information

        const firstName = App.Utils.String.escapeHtml($firstName.val());
        const lastName = App.Utils.String.escapeHtml($lastName.val());
        const fullName = `${firstName} ${lastName}`.trim();
        const email = App.Utils.String.escapeHtml($email.val());
        const phoneNumber = App.Utils.String.escapeHtml($phoneNumber.val());
        const address = App.Utils.String.escapeHtml($address.val());
        const city = App.Utils.String.escapeHtml($city.val());
        const zipCode = App.Utils.String.escapeHtml($zipCode.val());

        const addressParts = [];

        if (city) {
            addressParts.push(city);
        }

        if (zipCode) {
            addressParts.push(zipCode);
        }

        $('#customer-details').html(`
            <div>
                <div class="mb-2 fw-bold fs-3">
                    ${lang('contact_info')}
                </div>
                <div class="mb-2 fw-bold text-muted" ${!fullName ? 'hidden' : ''}>
                    ${fullName}
                </div>
                <div class="mb-2" ${!email ? 'hidden' : ''}>
                    ${email}
                </div>
                <div class="mb-2" ${!phoneNumber ? 'hidden' : ''}>
                    ${phoneNumber}
                </div>
                <div class="mb-2" ${!address ? 'hidden' : ''}>
                    ${address}
                </div>
                <div class="mb-2" ${!addressParts.length ? 'hidden' : ''}>
                    ${addressParts.join(', ')}
                </div>
            </div>
        `);

        // Update appointment form data for submission to server when the user confirms the appointment.

        const data = {};

        data.customer = {
            last_name: $lastName.val(),
            first_name: $firstName.val(),
            email: $email.val(),
            phone_number: $phoneNumber.val(),
            address: $address.val(),
            city: $city.val(),
            zip_code: $zipCode.val(),
            timezone: $selectTimezone.val(),
            allow_marketing: $allowMarketing.prop('checked') ? 1 : 0,
            custom_field_1: $customField1.val(),
            custom_field_2: $customField2.val(),
            custom_field_3: $customField3.val(),
            custom_field_4: $customField4.val(),
            custom_field_5: $customField5.val(),
        };

        data.appointment = {
            start_datetime:
                moment(App.Utils.UI.getDateTimePickerValue($selectDate)).format('YYYY-MM-DD') +
                ' ' +
                moment($('.selected-hour').data('value'), 'HH:mm').format('HH:mm') +
                ':00',
            end_datetime: calculateEndDatetime(),
            notes: $notes.val(),
            is_unavailability: false,
            id_users_provider: $selectProvider.val(),
            id_services: $selectService.val(),
        };

        data.manage_mode = Number(manageMode);

        if (manageMode) {
            data.appointment.id = vars('appointment_data').id;
            data.appointment_hash = vars('appointment_data').hash;
            data.customer.id = vars('customer_data').id;
        }

        $('input[name="post_data"]').val(JSON.stringify(data));
        $(document).trigger('formDataUpdated');
    }

    /**
     * This method calculates the end datetime of the current appointment.
     *
     * End datetime is depending on the service and start datetime fields.
     *
     * @return {String} Returns the end datetime in string format.
     */
    function calculateEndDatetime() {
        // Find selected service duration.
        const serviceId = $selectService.val();

        const service = vars('available_services').find(
            (availableService) => Number(availableService.id) === Number(serviceId),
        );

        if (!service) {
            return '';
        }

        // Add the duration to the start datetime.
        const selectedDate = moment(App.Utils.UI.getDateTimePickerValue($selectDate)).format('YYYY-MM-DD');

        const selectedHour = $('.selected-hour').data('value'); // HH:mm

        if (!selectedHour || !service.duration) {
            return '';
        }

        const startMoment = moment(selectedDate + ' ' + selectedHour);

        if (!startMoment.isValid()) {
            return '';
        }

        return startMoment.add({'minutes': parseInt(service.duration)}).format('YYYY-MM-DD HH:mm:ss');
    }

    /**
     * This method applies the appointment's data to the wizard so
     * that the user can start making changes on an existing record.
     *
     * @param {Object} appointment Selected appointment's data.
     * @param {Object} provider Selected provider's data.
     * @param {Object} customer Selected customer's data.
     *
     * @return {Boolean} Returns the operation result.
     */
    function applyAppointmentData(appointment, provider, customer) {
        try {
            applyingAppointmentData = true;
            hasManuallySelectedDate = false;

            // Set Appointment Date
            const startMoment = moment(appointment.start_datetime);
            lastDisplayedMonthMoment = startMoment.clone().startOf('month');
            App.Utils.UI.setDateTimePickerValue($selectDate, startMoment.toDate());

            // Apply Customer's Data
            $selectTimezone.val(customer.timezone || 'UTC');
            $lastName.val(customer.last_name);
            $firstName.val(customer.first_name);
            $email.val(customer.email);
            $phoneNumber.val(customer.phone_number);
            $address.val(customer.address);
            $city.val(customer.city);
            $zipCode.val(customer.zip_code);
            $allowMarketing.prop('checked', Number(customer.allow_marketing) === 1);
            const appointmentNotes = appointment.notes !== null ? appointment.notes : '';
            $notes.val(appointmentNotes);

            $customField1.val(customer.custom_field_1);
            $customField2.val(customer.custom_field_2);
            $customField3.val(customer.custom_field_3);
            $customField4.val(customer.custom_field_4);
            $customField5.val(customer.custom_field_5);

            // Select Service & Provider after restoring the appointment date and customer timezone.
            $selectService.val(appointment.id_services).trigger('change');
            $selectProvider.val(appointment.id_users_provider);
            applyingAppointmentData = false;
            $selectProvider.trigger('change');

            App.Pages.Booking.updateConfirmFrame();

            return true;
        } catch (exc) {
            applyingAppointmentData = false;
            return false;
        }
    }

    /**
     * Update the service description and information.
     *
     * This method updates the HTML content with a brief description of the
     * user selected service (only if available in db). This is useful for the
     * customers upon selecting the correct service.
     *
     * @param {Number} serviceId The selected service record id.
     */
    function updateServiceDescription(serviceId) {
        const $serviceDescription = $('#service-description');

        $serviceDescription.empty();

        const service = vars('available_services').find(
            (availableService) => Number(availableService.id) === Number(serviceId),
        );

        if (!service) {
            return; // Service not found
        }

        // Render the additional service information

        const additionalInfoParts = [];

        if (service.duration) {
            additionalInfoParts.push(`${lang('duration')}: ${service.duration} ${lang('minutes')}`);
        }

        if (Number(service.price) > 0) {
            additionalInfoParts.push(`${lang('price')}: ${Number(service.price).toFixed(2)} ${App.Utils.String.escapeHtml(service.currency)}`);
        }

        if (service.location) {
            additionalInfoParts.push(`${lang('location')}: ${App.Utils.String.escapeHtml(service.location)}`);
        }

        if (additionalInfoParts.length) {
            $(`
                <div class="mb-2 fst-italic">
                    ${additionalInfoParts.join(', ')}
                </div>
            `).appendTo($serviceDescription);
        }

        // Render the service description

        if (service.description?.length) {
            const escapedDescription = App.Utils.String.escapeHtml(service.description);

            const multiLineDescription = escapedDescription.replaceAll('\n', '<br/>');

            $(`
                <div class="text-muted">
                    ${multiLineDescription}
                </div>
            `).appendTo($serviceDescription);
        }
    }

    /**
     * Save customer information to localStorage.
     */
    function saveCustomerInfo() {
        const customerInfo = {
            firstName: $firstName.val(),
            lastName: $lastName.val(),
            email: $email.val(),
            phoneNumber: $phoneNumber.val(),
            address: $address.val(),
            city: $city.val(),
            zipCode: $zipCode.val(),
            customField1: $customField1.val(),
            customField2: $customField2.val(),
            customField3: $customField3.val(),
            customField4: $customField4.val(),
            customField5: $customField5.val(),
            rememberMe: true,
        };

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(customerInfo));
        } catch (e) {
            console.warn('Could not save customer info to localStorage:', e);
        }
    }

    /**
     * Load customer information from localStorage.
     * GET parameters have priority over stored values.
     */
    function loadCustomerInfo() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (!stored) {
                return;
            }

            const customerInfo = JSON.parse(stored);

            // Restore remember me checkbox state
            if (customerInfo.rememberMe) {
                $rememberMe.prop('checked', true);
            }

            // Get URL parameters
            const urlParams = new URLSearchParams(window.location.search);

            // Only populate fields that don't have GET params and are empty
            if (!urlParams.has('first_name') && !$firstName.val()) {
                $firstName.val(customerInfo.firstName || '');
            }
            if (!urlParams.has('last_name') && !$lastName.val()) {
                $lastName.val(customerInfo.lastName || '');
            }
            if (!urlParams.has('email') && !$email.val()) {
                $email.val(customerInfo.email || '');
            }
            if (!urlParams.has('phone_number') && !$phoneNumber.val()) {
                $phoneNumber.val(customerInfo.phoneNumber || '');
            }
            if (!urlParams.has('address') && !$address.val()) {
                $address.val(customerInfo.address || '');
            }
            if (!urlParams.has('city') && !$city.val()) {
                $city.val(customerInfo.city || '');
            }
            if (!urlParams.has('zip_code') && !$zipCode.val()) {
                $zipCode.val(customerInfo.zipCode || '');
            }
            if (!urlParams.has('custom_field_1') && !$customField1.val()) {
                $customField1.val(customerInfo.customField1 || '');
            }
            if (!urlParams.has('custom_field_2') && !$customField2.val()) {
                $customField2.val(customerInfo.customField2 || '');
            }
            if (!urlParams.has('custom_field_3') && !$customField3.val()) {
                $customField3.val(customerInfo.customField3 || '');
            }
            if (!urlParams.has('custom_field_4') && !$customField4.val()) {
                $customField4.val(customerInfo.customField4 || '');
            }
            if (!urlParams.has('custom_field_5') && !$customField5.val()) {
                $customField5.val(customerInfo.customField5 || '');
            }
        } catch (e) {
            console.warn('Could not load customer info from localStorage:', e);
        }
    }

    /**
     * Clear customer information from localStorage.
     */
    function clearCustomerInfo() {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (e) {
            console.warn('Could not clear customer info from localStorage:', e);
        }
    }

    /**
     * Initialize the remember me functionality.
     */
    function initializeRememberMe() {
        // Skip if in manage mode (checkbox not present, use appointment data)
        if (manageMode || !$rememberMe.length) {
            return;
        }

        // Load stored customer info on page load
        loadCustomerInfo();

        // Handle remember me checkbox change
        $rememberMe.on('change', function () {
            if ($(this).prop('checked')) {
                saveCustomerInfo();
            } else {
                clearCustomerInfo();
            }
        });

        // Save customer info before form submission if remember me is checked
        $bookAppointmentSubmit.on('click', function () {
            if ($rememberMe.prop('checked')) {
                saveCustomerInfo();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', initialize);

    return {
        manageMode,
        updateConfirmFrame,
        updateServiceDescription,
        validateCustomerForm,
    };
})();
