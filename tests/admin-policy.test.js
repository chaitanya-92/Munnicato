import test from 'node:test';
import assert from 'node:assert/strict';
import { adminEmails,isAdmin,recentAdminAuth,accountAccess,canManageAccount,serializeAccount,validAccountId } from '../server/admin-policy.js';
const allow=adminEmails(' Owner@example.com , other@example.com ');
const owner={id:'1',email:'owner@example.com',verifiedEmail:true};
test('owner access is fail closed and requires verified server identity',()=>{assert.equal(isAdmin(owner,allow),true);assert.equal(isAdmin(owner,new Set()),false);assert.equal(isAdmin({...owner,verifiedEmail:false},allow),false);assert.equal(isAdmin({id:'2',email:'stranger@example.com',verifiedEmail:true,admin:true},allow),false);});
test('admin session must be recently authenticated',()=>{assert.equal(recentAdminAuth({authenticatedAt:100},200),true);assert.equal(recentAdminAuth({authenticatedAt:100},1800101),false);assert.equal(recentAdminAuth({},200),false);assert.equal(recentAdminAuth({authenticatedAt:300},200),false);});
test('suspension and session revocation survive restoration',()=>{assert.equal(accountAccess({suspended:true},100),'ACCOUNT_SUSPENDED');assert.equal(accountAccess({suspended:false,revokedBefore:200},100),'SESSION_REVOKED');assert.equal(accountAccess({revokedBefore:200},201),null);assert.equal(accountAccess(null,0),null);});
test('owner cannot suspend self or another administrator',()=>{assert.equal(canManageAccount(owner,owner,allow),false);assert.equal(canManageAccount(owner,{id:'2',email:'other@example.com'},allow),false);assert.equal(canManageAccount(owner,{id:'3',email:'user@example.com'},allow),true);});
test('account serialization excludes credentials and private content',()=>{const out=serializeAccount('1',{name:'Test',email:'x@example.com',tokens:'secret',transcript:'private',driveFileId:'file'});assert.equal('tokens'in out,false);assert.equal('transcript'in out,false);assert.equal('driveFileId'in out,false);assert.equal(validAccountId('../x'),false);assert.equal(validAccountId('123'),true);});

test('optional immutable subject binding rejects another Google account with the same email',()=>{assert.equal(isAdmin(owner,allow,new Set(['1'])),true);assert.equal(isAdmin({...owner,id:'99'},allow,new Set(['1'])),false);});
