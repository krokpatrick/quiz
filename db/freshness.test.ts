import test from 'node:test';
import assert from 'node:assert/strict';
import { isStale } from './freshness.ts';

const now = new Date('2026-12-17T12:00:00.000Z');
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);

test('no previous synchronization is stale', () => {
    assert.equal(isStale(null, now), true);
});
test('a recent synchronization is fresh', () => {
    assert.equal(isStale(hoursAgo(23), now), false);
});
test('exactly 24 hours is stale', () => {
    assert.equal(isStale(hoursAgo(24), now), true);
});
test('more than 24 hours is stale', () => {
    assert.equal(isStale(hoursAgo(48), now), true);
});
test('future last-sync timestamp is stale (clock moved backwards)', () => {
    assert.equal(isStale(new Date(now.getTime() + 1000), now), true);
});
test('same instant is fresh', () => {
    assert.equal(isStale(now, now), false);
});
test('invalid last sync is stale', () => {
    assert.equal(isStale(new Date('invalid'), now), true);
});
