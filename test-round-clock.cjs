const assert=require('node:assert/strict');const {RoundClock,format}=require('./round-clock.js');
let now=1000,expires=0;const c=new RoundClock({now:()=>now,onExpire:()=>expires++});
assert.equal(c.remaining,60000);assert.equal(format(c.remaining),'01:00');now+=20000;assert.equal(c.remaining,60000);
c.start();now+=44999;assert.equal(format(c.remaining),'00:16');now++;assert.equal(c.remaining,15000);assert.equal(format(c.remaining),'00:15');
now+=15000;assert.equal(c.check(),false);assert.equal(c.expired,true);assert.equal(expires,1);assert.equal(c.start(),false);c.check();assert.equal(expires,1);
c.reset();assert.equal(c.remaining,60000);c.start();now+=5000;c.stop();now+=120000;assert.equal(c.elapsed,5000);assert.equal(c.expired,false);
c.reset();c.start();now+=120000;assert.equal(c.start(),false);assert.equal(expires,2);assert.equal(c.elapsed,60000);
console.log('Passed: idle, start, 15-second threshold, deadline, no duplicate expiry, reset, success freeze, background deadline.');
