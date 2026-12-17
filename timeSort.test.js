const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTimeToMinutes, isValidTime, sortByTime } = require('./timeSort.js');

test('sorts mixed 24-hour and AM/PM times chronologically', () => {
  const scenes = [
    { sceneNumber: '4', time: '2:00 PM' },
    { sceneNumber: '1', time: '06:30' },
    { sceneNumber: '3', time: '11:45 AM' },
    { sceneNumber: '5', time: '18:00' },
    { sceneNumber: '2', time: '7:15 AM' }
  ];

  const sorted = sortByTime(scenes, 'time');
  assert.deepEqual(
    sorted.map((s) => s.sceneNumber),
    ['1', '2', '3', '4', '5']
  );
});

test('handles midnight, noon, and equivalent 12h/24h times accurately', () => {
  assert.equal(parseTimeToMinutes('12:00 AM'), 0);
  assert.equal(parseTimeToMinutes('00:00'), 0);
  assert.equal(parseTimeToMinutes('12:00 PM'), 720);
  assert.equal(parseTimeToMinutes('12:30 PM'), 750);
  assert.equal(parseTimeToMinutes('23:59'), 1439);

  const items = [
    { id: 'noon', time: '12:00 PM' },
    { id: 'night', time: '11:30 PM' },
    { id: 'midnight', time: '12:00 AM' },
    { id: 'after-midnight', time: '00:15' },
    { id: 'afternoon', time: '13:00' }
  ];

  const sorted = sortByTime(items);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ['midnight', 'after-midnight', 'noon', 'afternoon', 'night']
  );
});

test('does not mutate the input array and supports custom time keys', () => {
  const cast = [
    { name: 'Maya', callTime: '1:00 PM' },
    { name: 'Leo', callTime: '06:00' },
    { name: 'Sam', callTime: '13:00' }
  ];
  const originalOrder = cast.map((c) => c.name);

  const sorted = sortByTime(cast, 'callTime');

  assert.deepEqual(
    cast.map((c) => c.name),
    originalOrder
  );
  assert.deepEqual(
    sorted.map((c) => c.name),
    ['Leo', 'Maya', 'Sam']
  );
});

test('rejects invalid or empty times and places unparseable entries last', () => {
  assert.equal(isValidTime(''), false);
  assert.equal(isValidTime('   '), false);
  assert.equal(isValidTime('25:00'), false);
  assert.equal(isValidTime('13:00 PM'), false);
  assert.equal(isValidTime('0:30 AM'), false);
  assert.equal(isValidTime('12:60'), false);
  assert.equal(isValidTime('8'), false);
  assert.equal(isValidTime('7 AM'), true);
  assert.equal(isValidTime('08:15'), true);

  const items = [
    { label: 'bad', time: 'TBD' },
    { label: 'early', time: '6:45 AM' },
    { label: 'late', time: '20:15' }
  ];
  const sorted = sortByTime(items);
  assert.deepEqual(
    sorted.map((item) => item.label),
    ['early', 'late', 'bad']
  );
});
