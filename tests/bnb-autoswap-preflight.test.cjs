const test=require('node:test');
const assert=require('node:assert/strict');
const {verify,RULES}=require('../bnb-autoswap-preflight.js');
const time=Date.parse('2026-12-25T15:00:00Z');
const A='0x'+'a'.repeat(40),B='0x'+'b'.repeat(40),P='0x'+'c'.repeat(40);
function good(){
 return {chainId:56,wallet:A,tokenAddress:B,poolAddress:P,
  pool:{chainId:56,address:P,liquidityUsd:225000,historyDays:90,projectActive:true,observedAt:time-2000},
  security:{checked:true,chainId:56,tokenAddress:B,honeypot:false,sellRestricted:false,criticalRisksResolved:true,checkedAt:time-2000},
  quote:{chainId:56,tokenOut:B,quotedAt:time-2000,walletVerified:true,samePool:true,
   slippageBps:35,priceImpactBps:25,gasUsd:.03,roundTripCostUsd:.19,
   sellSimulation:{success:true,tokenIn:B,quotedAt:time-2000}},
  risk:{openPositions:0,dailyLossUsd:0,rpcHealthy:true,walletBalanceVerified:true},
  permission:{type:'read-only',signatureRequested:false}};
}
test('base scenario passes paper and never authorizes live',()=>{let x=verify(good(),time);assert.equal(x.decision,'PAPER_ELIGIBLE');assert.equal(x.canExecute,false);assert.equal(x.canApprove,false)});
test('outside liquidity range blocks',()=>{for(const n of [149999,500001]){let s=good();s.pool.liquidityUsd=n;assert.equal(verify(s,time).decision,'WAIT')}})
test('honeypot and sell restrictions block',()=>{for(const k of ['honeypot','sellRestricted']){let s=good();s.security[k]=true;assert.equal(verify(s,time).decision,'WAIT')}})
test('missing sell quote blocks',()=>{let s=good();delete s.quote.sellSimulation;assert.equal(verify(s,time).decision,'WAIT')})
test('stale quote blocks',()=>{let s=good();s.quote.quotedAt=time-18000;assert.equal(verify(s,time).decision,'WAIT')})
test('missing gas blocks (not zero)',()=>{let s=good();s.quote.gasUsd=0;assert.equal(verify(s,time).decision,'WAIT')})
test('excessive round trip costs block',()=>{let s=good();s.quote.roundTripCostUsd=.45;assert.equal(verify(s,time).decision,'WAIT')})
test('wrong chain blocks',()=>{let s=good();s.chainId=1;assert.equal(verify(s,time).decision,'WAIT')})
test('never enables live even via options',()=>{let s=verify(good(),time,{mode:'LIVE',liveEnabled:true});assert.equal(s.canExecute,false);assert.equal(s.decision,'WAIT')})
test('budget is exactly the planned $20 envelope',()=>{assert.equal(RULES.swapUsd+RULES.gasReserveUsd+RULES.stableReserveUsd,RULES.capitalUsd)})
