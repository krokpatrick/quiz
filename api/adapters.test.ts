import test from 'node:test';
import assert from 'node:assert/strict';

import {
    ShapeError,
    toTestSummary,
    toTestList,
    toAnswer,
    toTestTasks,
    toResult,
} from './adapters.ts';

test('_id is accepted where id is expected', () => {
    assert.equal(
        toTestSummary({ _id: 'xyz', name: 'Test' }).id,
        'xyz'
    );
});

test('one broken entry does not take the whole list down', () => {
    const list = toTestList([
        { id: 'a', name: 'First' },
        { id: 'b' },
        { id: 'c', name: 'Third' },
    ]);

    assert.equal(list.length, 2);
});

test('missing optional fields receive default values', () => {
    const result = toTestSummary({
        id: 'a',
        name: 'Test',
    });

    assert.equal(result.description, '');
    assert.equal(result.numberOfTasks, 0);
});

test('a number is rejected where a string is expected', () => {
    assert.throws(() => {
        toTestSummary({ id: 123, name: 'Test' });
    }, ShapeError);
});

test('isCorrect holding yes is not a correct answer', () => {
    const answer = toAnswer({
        content: 'Answer',
        isCorrect: 'yes',
    });

    assert.equal(answer.isCorrect, false);
});

test('a timestamp is shortened to a plain date', () => {
    const result = toResult({
        id: 'abc',
        nick: 'Player',
        score: 8,
        total: 10,
        type: 'History',
        createdOn: '2026-12-10T12:30:00Z',
    });

    assert.equal(result.date, '2026-12-10');
});

test('result id is taken from the server identifier', () => {
    const result = toResult({
        _id: 'xyz',
        nick: 'Player',
        score: 8,
        total: 10,
        type: 'History',
        createdOn: '2026-12-10T12:30:00Z',
    });

    assert.equal(result.id, 'xyz');
});

test('an empty test list is valid', () => {
    assert.deepEqual(toTestList([]), []);
});

test('a test with no questions is valid', () => {
    assert.deepEqual(toTestTasks({ tasks: [] }), []);
});

test('a response that is not a list raises an error', () => {
    assert.throws(() => {
        toTestList({});
    }, ShapeError);
});