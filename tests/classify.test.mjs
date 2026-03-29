import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { classifyTask } from '../src/classify.mjs';

describe('classifyTask', () => {
  it('classifies bug fix prompts', () => {
    assert.strictEqual(classifyTask('fix the login bug'), 'fix');
    assert.strictEqual(classifyTask('debug the crash in auth'), 'fix');
    assert.strictEqual(classifyTask('there is an error in the output'), 'fix');
  });

  it('classifies feature prompts', () => {
    assert.strictEqual(classifyTask('add a new search feature'), 'feat');
    assert.strictEqual(classifyTask('create a user profile page'), 'feat');
    assert.strictEqual(classifyTask('implement pagination'), 'feat');
  });

  it('classifies refactor prompts', () => {
    assert.strictEqual(classifyTask('refactor the database module'), 'refactor');
    assert.strictEqual(classifyTask('rename getUserData to fetchUser'), 'refactor');
    assert.strictEqual(classifyTask('restructure the config files'), 'refactor');
  });

  it('classifies chore prompts', () => {
    assert.strictEqual(classifyTask('update the dependencies'), 'chore');
    assert.strictEqual(classifyTask('bump the version to 2.0'), 'chore');
    assert.strictEqual(classifyTask('install eslint'), 'chore');
  });

  it('classifies docs prompts', () => {
    assert.strictEqual(classifyTask('write the readme'), 'docs');
    assert.strictEqual(classifyTask('document the API endpoints'), 'docs');
    assert.strictEqual(classifyTask('explain how the auth flow works'), 'docs');
  });

  it('classifies test prompts', () => {
    assert.strictEqual(classifyTask('write tests for the parser'), 'test');
    assert.strictEqual(classifyTask('add test coverage for auth'), 'test');
    assert.strictEqual(classifyTask('verify the output matches'), 'test');
  });

  it('returns unknown for unrecognized prompts', () => {
    assert.strictEqual(classifyTask('hello'), 'unknown');
    assert.strictEqual(classifyTask('what is this code doing'), 'unknown');
  });

  it('is case insensitive', () => {
    assert.strictEqual(classifyTask('FIX the BUG'), 'fix');
    assert.strictEqual(classifyTask('ADD a new feature'), 'feat');
  });

  it('uses priority order when multiple types match', () => {
    assert.strictEqual(classifyTask('fix the bug and add a test'), 'fix');
    assert.strictEqual(classifyTask('add a new test for the feature'), 'feat');
  });

  it('only matches the first 200 characters', () => {
    const longPrompt = 'x'.repeat(200) + ' fix the bug';
    assert.strictEqual(classifyTask(longPrompt), 'unknown');
  });
});
