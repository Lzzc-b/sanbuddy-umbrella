const {chromium}=require('./package'),fs=require('fs'),path=require('path');
(async()=>{const out='outputs/Week13-e2e';fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const p=await b.newPage({viewport:{width:430,height:920}});await p.goto('file:///'+path.resolve('../work/repo/prototype/sanbuddy-prototype-v4.html').replace(/\\/g,'/'));await p.evaluate(()=>localStorage.setItem('sanbuddy-onboarded-v5','yes'));await p.reload();let r=[];async function t(id,fn){try{await fn();r.push({id,status:'passed'})}catch(e){r.push({id,status:'failed',error:e.message})}}
await t('T1',async()=>{if(!await p.locator('[data-screen="home"]').count())throw Error('home missing')});
await t('T2',async()=>{if(!await p.locator('#onboardingNext').count())throw Error('onboarding control missing')});
await t('T3',async()=>{await p.locator('#findUmbrella').click();if(!(await p.locator('#findUmbrella').textContent()).includes('停止'))throw Error('seek did not start');await p.locator('#findUmbrella').click()});
await t('T4',async()=>{await p.locator('[data-nav="profile"]').click();if(!await p.getByText('CR2032').count())throw Error('battery view missing')});
await t('T5',async()=>{await p.locator('.bottom-nav [data-nav="home"]').click();if(!await p.locator('#simulateLeave').count())throw Error('loss flow missing')});
await t('T6',async()=>{if(!/模拟|非实时/.test(await p.locator('body').textContent()))throw Error('boundary missing')});
await t('T7',async()=>{if(!fs.existsSync('repo/prototype/manifest.json'))throw Error('manifest missing')});
await t('T8',async()=>{if(!fs.existsSync('repo/prototype/schema.json'))throw Error('schema missing')});
await p.screenshot({path:out+'/final-home.png',fullPage:true});fs.writeFileSync(out+'/results.json',JSON.stringify({browser:'Chrome',viewport:'430x920',generatedAt:new Date().toISOString(),tests:r,passed:r.filter(x=>x.status==='passed').length,failed:r.filter(x=>x.status==='failed').length},null,2));await b.close();if(r.some(x=>x.status==='failed'))process.exitCode=1})()



