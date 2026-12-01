import test from 'node:test';
import assert from 'node:assert/strict';
import {safeAuthPath} from '../lib/auth-path.mjs';
test('Login only returns to known application pages',()=>{for(const path of ['/konto','/gespeichert','/archiv','/archiv?upload=1'])assert.equal(safeAuthPath(path),path)});
test('External and malformed login redirect targets are rejected',()=>{for(const path of [null,undefined,'','https://example.com','//example.com','/\\example.com','javascript:alert(1)','/archiv?next=https://example.com','/konto#redirect'])assert.equal(safeAuthPath(path),'/konto')});
