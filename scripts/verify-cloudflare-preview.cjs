'use strict';
const repo=process.env.GITHUB_REPOSITORY;
const sha=process.env.PREVIEW_CHECK_SHA||process.env.GITHUB_SHA;
const token=process.env.GITHUB_TOKEN;
if(!repo||!sha||!token)throw new Error('Missing GitHub Actions repository, SHA, or token context.');
const api='https://api.github.com/repos/'+repo+'/commits/'+sha+'/check-runs?per_page=100';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function main(){
 let preview='';
 for(let attempt=0;attempt<36;attempt++){
  const response=await fetch(api,{headers:{authorization:'Bearer '+token,accept:'application/vnd.github+json','x-github-api-version':'2022-11-28'}});
  if(!response.ok)throw new Error('GitHub Check Runs API returned HTTP '+response.status);
  const data=await response.json();
  const cf=(data.check_runs||[]).filter(x=>x.name==='Cloudflare Pages').sort((a,b)=>String(b.started_at||'').localeCompare(String(a.started_at||'')))[0];
  if(cf&&cf.status==='completed'){
   if(cf.conclusion!=='success')throw new Error('Cloudflare Pages deployment did not succeed: '+cf.conclusion);
   const match=String(cf.output?.summary||'').match(/<strong>Preview URL:<\/strong>[\s\S]*?<a href='(https:\/\/[^']+\.pages\.dev)'/);
   if(!match)throw new Error('Cloudflare Pages check run did not publish an actual hash-based Preview URL.');
   preview=match[1];break;
  }
  await sleep(10000);
 }
 if(!preview)throw new Error('Timed out waiting for Cloudflare Pages to publish its Preview URL.');
 const response=await fetch(preview,{redirect:'follow',signal:AbortSignal.timeout(20000)});
 if(response.status!==200)throw new Error('Cloudflare Preview URL returned HTTP '+response.status+': '+preview);
 console.log('CLOUDFLARE PREVIEW HTTP 200: '+preview);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
