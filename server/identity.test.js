import {test} from 'node:test';import assert from 'node:assert/strict';import {onRequest} from '../functions/api/identity.js';
test('disabled identity endpoint fails closed',async()=>assert.equal((await onRequest({request:new Request('https://example.com/api/identity'),env:{}})).status,503));
test('no Access JWT rejected',async()=>assert.equal((await onRequest({request:new Request('https://example.com/api/identity'),env:{NOTEHUB_CLOUD:'enabled',NOTES_DB:{},ACCESS_ISSUER:'https://test.cloudflareaccess.com',ACCESS_AUD:'aud'}})).status,401));
test('identity endpoint rejects mutations',async()=>assert.equal((await onRequest({request:new Request('https://example.com/api/identity',{method:'POST'}),env:{}})).status,405));
