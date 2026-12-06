const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
function run(url,endpoint='https://metrics.example.test/v1/count',visibilityState='visible'){
 const req=[], listeners={};const document={visibilityState,currentScript:{dataset:{endpoint}},addEventListener:(name,f)=>{listeners[name]=f}};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../docs/hub/aggregate.js'),'utf8'),{document,window:{location:new URL(url)},URL,fetch:(...args)=>{req.push(args);return Promise.resolve({});}});
 return {document,req,change:()=>listeners.visibilitychange?.(),click:(link,isTrusted=true)=>listeners.click?.({isTrusted,target:{closest:()=>({dataset:{link}})}})};
}
const page='https://bogdancourse.pro/hub/?utm_source=ig&utm_medium=social&email=demo@example.invalid';
let s=run(page,undefined,'hidden');
a.equal(s.req.length,0);s.document.visibilityState='visible';s.change();s.change();
s.click('knee');s.click('consultation');s.click('back');s.click('knee',false);
a.deepEqual(s.req.map(x=>x[1].body),['v1:instagram:view','v1:instagram:course','v1:instagram:consultation']);
for(const [,opts] of s.req){a.equal(opts.credentials,'omit');a.equal(opts.referrerPolicy,'no-referrer');a.equal(opts.keepalive,true);}
a.equal(run(page,'').req.length,0);
a.equal(run('https://bogdancourse.pro/hub/?utm_source=tiktok&utm_medium=paid').req[0][1].body,'v1:other:view');
console.log('Aggregate client tests passed');
