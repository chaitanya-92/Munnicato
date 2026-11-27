import test from 'node:test';import assert from 'node:assert/strict';import {sessionView} from '../src/config/sessionView.js';
const base={view:'grammar',production:true,hasHash:true,status:null,checking:true,error:''};
test('unknown session shows loader, never sign-in',()=>{assert.equal(sessionView(base),'checking');assert.equal(sessionView({...base,checking:false}),'checking');});
test('authenticated access keeps protected route',()=>{assert.equal(sessionView({...base,checking:false,status:{connected:true}}),'workspace');});
test('confirmed signed out only shows sign-in on protected route',()=>{assert.equal(sessionView({...base,checking:false,status:{connected:false}}),'signin');assert.equal(sessionView({...base,checking:false,status:{connected:false},hasHash:false}),'landing');});
test('failed session check is distinct from sign-out',()=>{assert.equal(sessionView({...base,checking:false,error:'Network error'}),'unavailable');});
test('explicit welcome stays public',()=>{assert.equal(sessionView({...base,view:'welcome'}),'landing');});
