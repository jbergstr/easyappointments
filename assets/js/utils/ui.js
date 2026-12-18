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
 * UI utility.
 *
 * This module provides commonly used UI functionality.
 */
window.App.Utils.UI = (function () {
    /**
     * Get the Flatpickr compatible date format.
     *
     * @return {String}
     */
    function getDateFormat() {
        switch (vars('date_format')) {
            case 'DMY':
                return 'd/m/Y';
            case 'MDY':
                return 'm/d/Y';
            case 'YMD':
                return 'Y/m/d';
            default:
                throw new Error('Invalid date format value.');
        }
    }

    /**
     * Get the Flatpickr compatible date format.
     *
     * @return {String}
     */
    function getTimeFormat() {
        switch (vars('time_format')) {
            case 'regular':
                return 'h:i K';
            case 'military':
                return 'H:i';
            default:
                throw new Error('Invalid date format value.');
        }
    }

    /**
     * Get the localization object.
     *
     * @return Object
     */
    function getFlatpickrLocale() {
        const firstWeekDay = vars('first_weekday');

        const firstWeekDayNumber = App.Utils.Date.getWeekdayId(firstWeekDay);

        return {
            weekdays: {
                shorthand: [
                    lang('sunday_short'),
                    lang('monday_short'),
                    lang('tuesday_short'),
                    lang('wednesday_short'),
                    lang('thursday_short'),
                    lang('friday_short'),
                    lang('saturday_short'),
                ],
                longhand: [
                    lang('sunday'),
                    lang('monday'),
                    lang('tuesday'),
                    lang('wednesday'),
                    lang('thursday'),
                    lang('friday'),
                    lang('saturday'),
                ],
            },
            months: {
                shorthand: [
                    lang('january_short'),
                    lang('february_short'),
                    lang('march_short'),
                    lang('april_short'),
                    lang('may_short'),
                    lang('june_short'),
                    lang('july_short'),
                    lang('august_short'),
                    lang('september_short'),
                    lang('october_short'),
                    lang('november_short'),
                    lang('december_short'),
                ],
                longhand: [
                    lang('january'),
                    lang('february'),
                    lang('march'),
                    lang('april'),
                    lang('may'),
                    lang('june'),
                    lang('july'),
                    lang('august'),
                    lang('september'),
                    lang('october'),
                    lang('november'),
                    lang('december'),
                ],
            },
            daysInMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
            firstDayOfWeek: firstWeekDayNumber,
            ordinal: function (nth) {
                const s = nth % 100;

                if (s > 3 && s < 21) return 'th';
                switch (s % 10) {
                    case 1:
                        return 'st';
                    case 2:
                        return 'nd';
                    case 3:
                        return 'rd';
                    default:
                        return 'th';
                }
            },
            rangeSeparator: ` ${lang('to')} `,
            weekAbbreviation: lang('week_short'),
            scrollTitle: lang('scroll_to_increment'),
            toggleTitle: lang('click_to_toggle'),
            amPM: ['am', 'pm'],
            yearAriaLabel: lang('year'),
            monthAriaLabel: lang('month'),
            hourAriaLabel: lang('hour'),
            minuteAriaLabel: lang('minute'),
            time_24hr: false,
        };
    }

    /**
     * Initialize the date time picker component.
     *
     * This method is based on jQuery UI.
     *
     * @param {jQuery} $target
     * @param {Object} [params]
     */
    function initializeDateTimePicker($target, params = {}) {
        $target.flatpickr({
            enableTime: true,
            allowInput: true,
            static: true,
            dateFormat: `${getDateFormat()} ${getTimeFormat()}`,
            time_24hr: vars('time_format') === 'military',
            locale: getFlatpickrLocale(),
            ...params,
        });
    }

    /**
     * Initialize the date picker component.
     *
     * This method is based on jQuery UI.
     *
     * @param {jQuery} $target
     * @param {Object} [params]
     */
    function initializeDatePicker($target, params = {}) {
        $target.flatpickr({
            allowInput: true,
            dateFormat: getDateFormat(),
            locale: getFlatpickrLocale(),
            static: true,
            ...params,
        });
    }

    /**
     * Initialize the time picker component.
     *
     * This method is based on jQuery UI.
     *
     * @param {jQuery} $target
     * @param {Object} [params]
     */
    function initializeTimePicker($target, params = {}) {
        $target.flatpickr({
            noCalendar: true,
            enableTime: true,
            allowInput: true,
            dateFormat: getTimeFormat(),
            time_24hr: vars('time_format') === 'military',
            locale: getFlatpickrLocale(),
            static: true,
            ...params,
        });
    }

    /**
     * Parse a native datetime-local value as calendar fields, without a timezone.
     *
     * @param {String} value
     *
     * @return {Object}
     */
    function parseNativeDateTimeValue(value) {
        const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);

        if (!match) {
            throw new Error('Invalid datetime-local value.');
        }

        const [, yearValue, monthValue, dayValue, hourValue, minuteValue] = match;
        const year = Number(yearValue);
        const month = Number(monthValue);
        const day = Number(dayValue);
        const hour = Number(hourValue);
        const minute = Number(minuteValue);
        const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
        const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

        if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1] || hour > 23 || minute > 59) {
            throw new Error('Invalid datetime-local value.');
        }

        return {year, month, day, hour, minute};
    }

    /**
     * Convert a native datetime-local value or SQL datetime into the native input format.
     *
     * @param {String|Date} value
     *
     * @return {String}
     */
    function formatNativeDateTimeValue(value) {
        let nativeValue;

        if (value instanceof Date) {
            if (Number.isNaN(value.getTime())) {
                throw new Error('Invalid date value.');
            }

            nativeValue = [
                String(value.getFullYear()).padStart(4, '0'),
                String(value.getMonth() + 1).padStart(2, '0'),
                String(value.getDate()).padStart(2, '0'),
            ].join('-');
            nativeValue += `T${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
        } else if (typeof value === 'string') {
            const sqlMatch = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}):\d{2}$/.exec(value);

            if (sqlMatch) {
                nativeValue = `${sqlMatch[1]}T${sqlMatch[2]}`;
            } else {
                nativeValue = value;
            }
        } else {
            throw new Error('Invalid date value.');
        }

        parseNativeDateTimeValue(nativeValue);

        return nativeValue;
    }

    /**
     * Convert a calendar date to a continuous day number without applying timezone or DST rules.
     *
     * @param {Object} dateTime
     *
     * @return {Number}
     */
    function getDateNumber(dateTime) {
        const year = dateTime.year - (dateTime.month <= 2 ? 1 : 0);
        const era = Math.floor(year / 400);
        const yearOfEra = year - era * 400;
        const month = dateTime.month + (dateTime.month > 2 ? -3 : 9);
        const dayOfYear = Math.floor((153 * month + 2) / 5) + dateTime.day - 1;

        return era * 146097 + yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
    }

    /**
     * Convert a continuous day number back to calendar fields.
     *
     * @param {Number} dayNumber
     *
     * @return {Object}
     */
    function getDateFromNumber(dayNumber) {
        const era = Math.floor(dayNumber / 146097);
        const dayOfEra = dayNumber - era * 146097;
        const yearOfEra = Math.floor(
            (dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) / 365,
        );
        let year = yearOfEra + era * 400;
        const dayOfYear = dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
        const monthOfYear = Math.floor((5 * dayOfYear + 2) / 153);
        const day = dayOfYear - Math.floor((153 * monthOfYear + 2) / 5) + 1;
        const month = monthOfYear + (monthOfYear < 10 ? 3 : -9);

        year += month <= 2 ? 1 : 0;

        if (year < 0 || year > 9999) {
            throw new Error('Date is outside the supported range.');
        }

        return {year, month, day};
    }

    /**
     * Set a native datetime-local input from calendar fields or a SQL datetime.
     *
     * @param {jQuery} $target
     * @param {String|Date} value
     */
    function setNativeDateTimeValue($target, value) {
        if (!$target?.length) {
            throw new Error('Empty $target argument provided.');
        }

        const nativeValue = formatNativeDateTimeValue(value);
        $target.val(nativeValue);

        if ($target.val() !== nativeValue) {
            throw new Error('The datetime-local value is not supported by the browser.');
        }
    }

    /**
     * Get the value of a native datetime-local input.
     *
     * @param {jQuery} $target
     *
     * @return {String}
     */
    function getNativeDateTimeValue($target) {
        if (!$target?.length) {
            throw new Error('Empty $target argument provided.');
        }

        return $target.val() || '';
    }

    /**
     * Convert a native datetime-local value to the SQL datetime format.
     *
     * @param {String} value
     *
     * @return {String}
     */
    function nativeDateTimeToSql(value) {
        parseNativeDateTimeValue(value);

        return `${value.replace('T', ' ')}:00`;
    }

    /**
     * Get the difference from the first local date-time to the second in wall-clock minutes.
     *
     * @param {String} firstValue
     * @param {String} secondValue
     *
     * @return {Number}
     */
    function getNativeDateTimeDifferenceInMinutes(firstValue, secondValue) {
        const first = parseNativeDateTimeValue(firstValue);
        const second = parseNativeDateTimeValue(secondValue);
        const firstMinutes = getDateNumber(first) * 1440 + first.hour * 60 + first.minute;
        const secondMinutes = getDateNumber(second) * 1440 + second.hour * 60 + second.minute;

        return secondMinutes - firstMinutes;
    }

    /**
     * Add wall-clock minutes to a native datetime-local value without applying timezone or DST rules.
     *
     * @param {String} value
     * @param {Number} minutes
     *
     * @return {String}
     */
    function addMinutesToNativeDateTimeValue(value, minutes) {
        if (!Number.isSafeInteger(minutes)) {
            throw new Error('Invalid date-time duration.');
        }

        const dateTime = parseNativeDateTimeValue(value);
        const totalMinutes = getDateNumber(dateTime) * 1440 + dateTime.hour * 60 + dateTime.minute + minutes;
        const dayNumber = Math.floor(totalMinutes / 1440);
        const minutesOfDay = totalMinutes - dayNumber * 1440;
        const date = getDateFromNumber(dayNumber);
        const dateValue = `${String(date.year).padStart(4, '0')}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
        const timeValue = `${String(Math.floor(minutesOfDay / 60)).padStart(2, '0')}:${String(minutesOfDay % 60).padStart(2, '0')}`;

        return `${dateValue}T${timeValue}`;
    }

    /**
     * Initialize the select dropdown component.
     *
     * This method is based on Select2.
     *
     * @param {jQuery} $target
     * @param {Object} [params]
     */
    function initializeDropdown($target, params = {}) {
        $target.select2(params);
    }

    /**
     * Initialize the text editor component.
     *
     * This method is based on Trumbowyg.
     *
     * @param {jQuery} $target
     * @param {Object} [params]
     */
    function initializeTextEditor($target, params = {}) {
        $target.trumbowyg(params);
    }

    /**
     * Get Date, Date-Time or Time picker value.
     *
     * @param {jQuery} $target
     *
     * @return {Date}
     */
    function getDateTimePickerValue($target) {
        if (!$target?.length) {
            throw new Error('Empty $target argument provided.');
        }

        return $target[0]._flatpickr.selectedDates[0];
    }

    /**
     * Set Date, Date-Time or Time picker value.
     *
     * @param {jQuery} $target
     * @param {Date} value
     */
    function setDateTimePickerValue($target, value) {
        if (!$target?.length) {
            throw new Error('Empty $target argument provided.');
        }

        return $target[0]._flatpickr.setDate(value);
    }

    return {
        initializeDateTimePicker,
        initializeDatePicker,
        initializeTimePicker,
        initializeDropdown,
        initializeTextEditor,
        setNativeDateTimeValue,
        getNativeDateTimeValue,
        nativeDateTimeToSql,
        getNativeDateTimeDifferenceInMinutes,
        addMinutesToNativeDateTimeValue,
        getDateTimePickerValue,
        setDateTimePickerValue,
    };
})();
