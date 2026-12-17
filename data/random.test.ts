import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickOne, shuffle, shuffleTasks } from './random.ts';

test('shuffle preserves elements and does not mutate the input', () => {
    const original = Object.freeze([1, 2, 3, 4, 5]);
    const shuffled = shuffle(original);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), [...original]);
    assert.deepEqual(original, [1, 2, 3, 4, 5]);
    assert.notStrictEqual(shuffled, original);
});

test('shuffle handles empty and single-item arrays', () => {
    assert.deepEqual(shuffle([]), []);
    assert.deepEqual(shuffle([42]), [42]);
});

test('shuffle has variable first elements over 200 runs', () => {
    const first = new Set(Array.from({ length: 200 }, () => shuffle([1, 2, 3, 4, 5])[0]));
    assert.ok(first.size > 1);
});

test('pickOne returns undefined for an empty list', () => {
    assert.equal(pickOne([]), undefined);
});

test('pickOne always returns an item from the input', () => {
    const items = ['one', 'two', 'three'];
    for (let i = 0; i < 200; i++) assert.ok(items.includes(pickOne(items)!));
});

test('pickOne can choose different elements', () => {
    const selected = new Set(Array.from({ length: 200 }, () => pickOne([1, 2, 3, 4])));
    assert.ok(selected.size > 1);
});

test('shuffleTasks keeps every answer with its own question and preserves correctness', () => {
    const original = [
        { question: 'A', duration: 10, answers: [{ content: 'A1', isCorrect: true }, { content: 'A2', isCorrect: false }] },
        { question: 'B', duration: 20, answers: [{ content: 'B1', isCorrect: false }, { content: 'B2', isCorrect: true }] },
    ];
    const result = shuffleTasks(original);
    for (const task of result) {
        const source = original.find(item => item.question === task.question)!;
        assert.equal(task.duration, source.duration);
        assert.deepEqual(
            [...task.answers].sort((a, b) => a.content.localeCompare(b.content)),
            [...source.answers].sort((a, b) => a.content.localeCompare(b.content)),
        );
        assert.notStrictEqual(task.answers, source.answers);
    }
    assert.deepEqual(original[0].answers.map(a => a.content), ['A1', 'A2']);
});
