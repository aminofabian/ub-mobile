import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayStory, hourWords } from '../src/lib/day-story';

const at = (hour: number, kes: number) => ({ hour, revenueCents: kes * 100, saleCount: 1 });

test('hours are said the way people say them', () => {
  assert.deepEqual([0, 7, 12, 15, 23, 24].map(hourWords), ['12am', '7am', '12pm', '3pm', '11pm', '12am']);
});

test('today is compared with the same weekday last week, only up to this hour', () => {
  const lastWeek = [at(9, 1000), at(11, 1000), at(18, 9000)];
  // By 3pm last Sunday had 2,000; the 9,000 taken that evening is not held against a day that is not over.
  assert.equal(dayStory({ hourNow: 15, today: [at(9, 1500), at(12, 1500)], lastWeek, weekday: 'Sunday' })?.line, 'Ahead of last Sunday by this time, up 50%.');
  assert.equal(dayStory({ hourNow: 15, today: [at(9, 1000)], lastWeek, weekday: 'Sunday' })?.line, 'Quieter than last Sunday by this time, down 50%.');
  assert.equal(dayStory({ hourNow: 15, today: [at(9, 2100)], lastWeek, weekday: 'Sunday' })?.line, 'About the same as last Sunday by this time.');
});

test('with nothing fair to compare with, nothing is compared', () => {
  assert.equal(dayStory({ hourNow: 15, today: [at(9, 500)], lastWeek: null, weekday: 'Sunday' })?.line, 'Sales are coming in.');
  assert.equal(dayStory({ hourNow: 15, today: [at(9, 500)], lastWeek: [at(18, 900)], weekday: 'Sunday' })?.line, 'Already ahead of last Sunday, which had no sales by this time.');
  assert.equal(dayStory({ hourNow: 10, today: [], lastWeek: [], weekday: 'Sunday' })?.line, 'No sales yet today.');
  assert.equal(dayStory({ hourNow: 10, today: [], lastWeek: [at(8, 300)], weekday: 'Sunday' })?.line, 'No sales yet. By this time last Sunday the till had started.');
  assert.equal(dayStory({ hourNow: 10, today: null, lastWeek: [], weekday: 'Sunday' }), null);
});

test('the bars run from the first sale to now, with the quiet hours left in', () => {
  const story = dayStory({ hourNow: 12, today: [at(9, 100), at(11, 300), at(16, 999)], lastWeek: null, weekday: 'Sunday' });
  assert.deepEqual(story?.bars, [10000, 0, 30000, 0]);
  assert.equal(story?.firstHour, 9);
  assert.equal(story?.aside, 'Busiest so far: 11am to 12pm');
  // A sale stamped later than now (a clock that is out) is not drawn or counted.
  assert.equal(dayStory({ hourNow: 12, today: [at(16, 999)], lastWeek: null, weekday: 'Sunday' })?.line, 'No sales yet today.');
});

test('one hour of sales has no busiest hour to name', () => {
  const story = dayStory({ hourNow: 9, today: [at(9, 100)], lastWeek: null, weekday: '' });
  assert.equal(story?.aside, null);
  assert.deepEqual(story?.bars, [10000]);
});

test('a figure the server did not send is not counted as money', () => {
  const story = dayStory({ hourNow: 12, today: [{ hour: 9, revenueCents: null, saleCount: 2 }, at(10, 200)], lastWeek: [at(9, 200)], weekday: 'Monday' });
  assert.equal(story?.line, 'About the same as last Monday by this time.');
  assert.deepEqual(story?.bars, [20000, 0, 0]);
});
