import {chromium} from '@playwright/test';
import lighthouse from 'lighthouse';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({args:['--remote-debugging-port=9222','--no-sandbox']});
try{
 await mkdir('test-results',{recursive:true});
 for(const [name,path] of [['home','/'],['picker','/pick-a-movie']]){
   const result=await lighthouse('http://127.0.0.1:4173'+path,{port:9222,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']});
   const scores=Object.fromEntries(Object.entries(result.lhr.categories).map(([key,value])=>[key,Math.round(value.score*100)]));
   console.log('LIGHTHOUSE_MOBILE '+name+' '+JSON.stringify(scores));
   await writeFile('test-results/lighthouse-'+name+'.json',result.report);
   if(scores.performance<85||scores.accessibility<90)process.exitCode=1;
 }
}finally{await browser.close();}
