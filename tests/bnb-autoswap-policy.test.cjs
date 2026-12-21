'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Policy=require('../bnb-autoswap-policy.js');
const BNB='0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const TOKEN='0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82';
const NOW=Date.parse('2026-12-21T11:00:00Z');
const policy=()=>({
 maxCapitalUsd:100,maxPerSwapUsd:10,maxDailyLossUsd:5,
 expiryIso:new Date(NOW+7*864e5).toISOString(),
 allowedTokenAddresses:[TOKEN]
});
const market=()=>({
 chainId:56,tokenAddress:TOKEN,quoteTimestamp:NOW-1000,
 slippageBps:15,priceImpactBps:12,
 liquidityUsd:350000,poolVerified:true,samePool:true,
 tokenSellabilityVerified:true,tokenSecurityVerified:true,
 dailyLossUsd:0,openPositions:0,
 strategy:{status:'CANDIDATO_DIDATTICO',executionEnabled:false}
});
test('DEFAULT never spends money and has no wallet permissions',()=>{
 const d=Policy.DEFAULT;
 assert.equal(d.mode,'PAPER');
 assert.equal(d.executionEnabled,false);
 assert.equal(d.liveAuthorization,null);
 assert.equal(d.maxCapitalUsd,0);
 assert.equal(Policy.validate(d,NOW).readyForPaper,false);
});
test('explicit initial limits validated and normalised without any LIVE switch',()=>{
 const v=Policy.validate(policy(),NOW);
 assert.equal(v.readyForPaper,true);
 assert.equal(v.policy.maxCapitalUsd,100);
 assert.equal(v.policy.maxPerSwapUsd,10);
 assert.equal(v.policy.maxDailyLossUsd,5);
 assert.equal(v.policy.executionEnabled,false);
 assert.equal(v.policy.allowedTokenAddresses[0],TOKEN);
 assert.equal(Policy.configure({...policy(),mode:'LIVE',executionEnabled:true,liveAuthorization:'SECRET'}).executionEnabled,false);
 assert.equal(Policy.configure({...policy(),mode:'LIVE',executionEnabled:true}).mode,'PAPER');
});
test('no autonomous trading when rules absent, expired, malformed or exceeding budget',()=>{
 const wrong=[
 {},{...policy(),allowedTokenAddresses:[]},{...policy(),maxCapitalUsd:0},
 {...policy(),maxDailyLossUsd:200},{...policy(),maxPerSwapUsd:150},
 {...policy(),expiryIso:new Date(NOW-86400000).toISOString()}
 ];
 for(const raw of wrong){
  const res=Policy.assess(raw,market(),NOW);
  assert.equal(res.decision,'WAIT');
  assert.equal(res.executionEnabled,false);
  assert.equal(res.willSendTransaction,false);
 }
});
test('unknown tokens, chain mismatch, mismatched pools and stale quotes fail closed',()=>{
 const mods=[
 {tokenAddress:BNB},{chainId:1},{samePool:false},{poolVerified:false},
 {quoteTimestamp:NOW-120000},{quoteTimestamp:NOW+30000},{liquidityUsd:90000},
 {slippageBps:90},{priceImpactBps:90},{tokenSellabilityVerified:false},
 {tokenSecurityVerified:false},{dailyLossUsd:5},{dailyLossUsd:undefined},
 {openPositions:1},{openPositions:null},{strategy:{status:'ATTESA',executionEnabled:false}}
 ];
 for(const m of mods){
  const x=Policy.assess(policy(),{...market(),...m},NOW);
  assert.equal(x.decision,'WAIT',JSON.stringify(m));
 }
});
test('even a valid market can produce only PAPER_CANDIDATE and never a real swap',()=>{
 const x=Policy.assess(policy(),market(),NOW);
 assert.equal(x.decision,'PAPER_CANDIDATE');
 assert.equal(x.paperNotionalUsd,10);
 assert.equal(x.executionEnabled,false);
 assert.equal(x.willSign,false);
 assert.equal(x.willSendTransaction,false);
 assert.match(x.reason,/Solo scenario su carta/);
});
test('browser integration discloses absence of MetaMask spending permission and H24',()=>{
 const ui=fs.readFileSync('bnb-autoswap-panel.js','utf8');
 const scripts=fs.readFileSync('index.html','utf8');
 assert.match(scripts,/'bnb-autoswap-policy\.js','bnb-autoswap-panel\.js'/);
 assert.match(ui,/Nessun acquisto o vendita automatica è attivo/);
 assert.match(ui,/non attiva il bot H24/i);
 assert.match(ui,/Advanced Permissions ERC-7715/);
 assert.match(ui,/maxCapitalUsd/);
 assert.match(ui,/maxPerSwapUsd/);
 assert.match(ui,/maxDailyLossUsd/);
 assert.match(ui,/allowedTokenAddresses/);
 assert.match(ui,/expiryIso/);
 assert.match(ui,/kiberBnbSpecHome/);
 assert.match(ui,/Salva regole locali/);
 assert.doesNotThrow(()=>new Function(ui));
});
test('No key exfiltration, signing, wallet API, swap execution or real-money mode anywhere in new code',()=>{
 const source=fs.readFileSync('bnb-autoswap-policy.js','utf8')+'\n'+fs.readFileSync('bnb-autoswap-panel.js','utf8');
 assert.doesNotMatch(source,/eth_sendTransaction|eth_sendRawTransaction|sendTransaction\(|wallet_requestExecutionPermissions|approve\(|\bprivateKey\b|seed\s*phrase|secretRecovery|\.signMessage\(/);
 assert.doesNotMatch(source,/\bfetch\s*\(/);
 assert.doesNotMatch(source,/new\s+WebSocket\s*\(/);
 assert.equal(Policy.configure(policy()).liveAuthorization,null);
});
