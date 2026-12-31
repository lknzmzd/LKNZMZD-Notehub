import {test} from 'node:test';
import assert from 'node:assert/strict';
import {accountDatabaseName} from './account-storage.js';
test('account database names are deterministic and identity-specific',()=>{
 assert.equal(accountDatabaseName('owner-a'),accountDatabaseName('owner-a'));
 assert.notEqual(accountDatabaseName('owner-a'),accountDatabaseName('owner-b'));
 assert.notEqual(accountDatabaseName('a/b'),accountDatabaseName('a_b'));
 assert.notEqual(accountDatabaseName('é'),accountDatabaseName('e\u0301'));
});
test('reject invalid account identifiers',()=>{
 for(const value of ['',null,undefined,42,'x'.repeat(257)])assert.throws(()=>accountDatabaseName(value),/Invalid account/);
});

test('account database names distinguish case and suffixes',()=>{assert.notEqual(accountDatabaseName('owner'),accountDatabaseName('owner '));assert.notEqual(accountDatabaseName('Owner'),accountDatabaseName('owner'))});
