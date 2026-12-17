(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CallSheetTime = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Parse a 24-hour ("14:30", "06:00") or 12-hour AM/PM ("2:30 PM", "12:00 AM", "7 AM")
   * time string into minutes since midnight (0..1439).
   * Returns null if the input is empty or invalid.
   *
   * @param {string} timeStr
   * @returns {number | null}
   */
  function parseTimeToMinutes(timeStr) {
    if (typeof timeStr !== 'string') {
      return null;
    }

    var trimmed = timeStr.trim();
    if (!trimmed) {
      return null;
    }

    // Match optional minutes with AM/PM, or HH:MM without AM/PM
    var match = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*([AaPp]\.?[Mm]\.?)?$/);
    if (!match) {
      return null;
    }

    var hours = Number(match[1]);
    var minutesStr = match[2];
    var meridiemRaw = match[3];

    // Require minutes when no AM/PM is provided (e.g., "08:30", not bare "8")
    if (!meridiemRaw && minutesStr === undefined) {
      return null;
    }

    var minutes = minutesStr !== undefined ? Number(minutesStr) : 0;
    if (minutes < 0 || minutes > 59) {
      return null;
    }

    if (meridiemRaw) {
      var meridiem = meridiemRaw.replace(/\./g, '').toUpperCase();
      if (hours < 1 || hours > 12) {
        return null;
      }
      if (meridiem === 'AM') {
        hours = hours === 12 ? 0 : hours;
      } else if (meridiem === 'PM') {
        hours = hours === 12 ? 12 : hours + 12;
      }
    } else {
      if (hours < 0 || hours > 23) {
        return null;
      }
    }

    return hours * 60 + minutes;
  }

  /**
   * Check whether a string is a valid 24-hour or AM/PM time.
   *
   * @param {string} timeStr
   * @returns {boolean}
   */
  function isValidTime(timeStr) {
    return parseTimeToMinutes(timeStr) !== null;
  }

  /**
   * Return a new array of items sorted chronologically by a time property.
   * Items with unparseable times are placed at the end while preserving relative order.
   *
   * @template T
   * @param {T[]} items
   * @param {string} [timeKey='time']
   * @returns {T[]}
   */
  function sortByTime(items, timeKey) {
    var key = timeKey || 'time';
    if (!Array.isArray(items)) {
      return [];
    }

    return items.slice().sort(function (a, b) {
      var minsA = parseTimeToMinutes(a && a[key]);
      var minsB = parseTimeToMinutes(b && b[key]);
      var valA = minsA === null ? Number.POSITIVE_INFINITY : minsA;
      var valB = minsB === null ? Number.POSITIVE_INFINITY : minsB;
      return valA - valB;
    });
  }

  return {
    parseTimeToMinutes: parseTimeToMinutes,
    isValidTime: isValidTime,
    sortByTime: sortByTime
  };
});
