import test from 'node:test';
import assert from 'node:assert/strict';
import {claimPlayback,releasePlayback} from '../src/lib/exclusivePlayback.js';
import {recordingEndpoint,recordingMediaEndpoint} from '../src/lib/recordingEndpoints.js';
class Player extends EventTarget { pauses=0; pause(){this.pauses++;this.dispatchEvent(new Event('pause'));} }
test('a newly started review player pauses the previous one only',()=>{
 const a=new Player(),b=new Player();
 claimPlayback(a);claimPlayback(a);assert.equal(a.pauses,0);
 claimPlayback(b);assert.equal(a.pauses,1);assert.equal(b.pauses,0);
 b.dispatchEvent(new Event('ended'));claimPlayback(a);assert.equal(b.pauses,0);releasePlayback(a);
});
test('recording endpoints encode identifiers consistently',()=>{
 assert.equal(recordingEndpoint('a/b ?'),'/api/recordings/a%2Fb%20%3F');
 assert.equal(recordingMediaEndpoint('abc'),'/api/recordings/abc/media');
});
