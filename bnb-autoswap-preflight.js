/* Kiber BNB AutoSwap PRE-FLIGHT 0.1: validation only.
 * Chain 56; fail closed; NEVER signs, approves or sends a transaction.
 * Inputs must come from separately authenticated, time-checked adapters.
 */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.KiberBnbAutoSwapPreflight=api;
})(typeof window==='object'?window:typeof globalThis==='object'?globalThis:null,function(){
 'use strict';
 const CHAIN_ID=56, ADDRESS=/^0x[a-f0-9]{40}$/i;
 const RULES=Object.freeze({
  chainId:56, capitalUsd:20, swapUsd:12, stableReserveUsd:4, gasReserveUsd:4,
  minLiquidityUsd:150000, maxLiquidityUsd:500000,
  maxSlippageBps:50,maxPriceImpactBps:50,maxRoundTripCostUsd:0.35,
  quoteMaxAgeMs:15000, scanMaxAgeMs:60000,
  maxOpenPositions:1, liveEnabled:false, mode:'PAPER'
 });
 function finite(n){return typeof n==='number'&&Number.isFinite(n)}
 function timeOf(x){if(typeof x==='number')return x; if(typeof x==='string')return Date.parse(x);return NaN}
 function same(a,b){return String(a||'').toLowerCase()===String(b||'').toLowerCase()}
 function verify(input={}, now=Date.now(), overrides={}){
  const cfg={...RULES,...overrides}, problems=[];
  const fail=(ok,msg)=>{if(!ok)problems.push(msg)};
  const age=(value,maximum)=>{const t=timeOf(value);return Number.isFinite(t)&&t<=now&&now-t<=maximum};
  fail(cfg.chainId===CHAIN_ID&&input.chainId===CHAIN_ID,'Rete non confermata: BNB Smart Chain 56');
  fail(cfg.mode==='PAPER'&&cfg.liveEnabled===false,'Il preflight non autorizza il LIVE');
  fail([cfg.capitalUsd,cfg.swapUsd,cfg.stableReserveUsd,cfg.gasReserveUsd].every(finite),'Budget incompleto');
  fail(cfg.capitalUsd>0&&cfg.swapUsd>0&&cfg.gasReserveUsd>0&&cfg.stableReserveUsd>=0&&cfg.swapUsd+cfg.gasReserveUsd+cfg.stableReserveUsd<=cfg.capitalUsd,'Ripartizione capitale non valida');
  fail(ADDRESS.test(String(input.wallet||'')),'Wallet EVM mancante');
  fail(ADDRESS.test(String(input.tokenAddress||'')),'Contratto token mancante');
  fail(ADDRESS.test(String(input.poolAddress||'')),'Pool BSC mancante');
  fail(input.pool?.chainId===CHAIN_ID&&same(input.pool?.address,input.poolAddress),'Pool non associata alla rete/indirizzo');
  fail(age(input.pool?.observedAt,cfg.scanMaxAgeMs),'Dati pool assenti o obsoleti');
  const l=input.pool?.liquidityUsd;
  fail(finite(l)&&l>=cfg.minLiquidityUsd&&l<=cfg.maxLiquidityUsd,'Liquidita pool fuori dal range $150k-$500k');
  fail(input.pool?.projectActive===true&&input.pool?.historyDays>=30,'Storico/progetto attivo non verificato');
  fail(input.security?.checked===true&&input.security?.chainId===CHAIN_ID&&same(input.security?.tokenAddress,input.tokenAddress),'Sicurezza contratto non verificata');
  fail(input.security?.honeypot===false&&input.security?.sellRestricted===false&&input.security?.criticalRisksResolved===true,'Rischi di vendita o contratto non risolti');
  fail(age(input.security?.checkedAt,cfg.scanMaxAgeMs),'Verifica sicurezza scaduta');
  const q=input.quote;
  fail(q?.chainId===CHAIN_ID&&same(q?.tokenOut,input.tokenAddress),'Preventivo BUY non coerente');
  fail(age(q?.quotedAt,cfg.quoteMaxAgeMs),'Preventivo BUY assente o scaduto');
  fail(q?.sellSimulation?.success===true&&q?.sellSimulation?.tokenIn&&same(q.sellSimulation.tokenIn,input.tokenAddress),'Simulazione SELL assente o fallita');
  fail(age(q?.sellSimulation?.quotedAt,cfg.quoteMaxAgeMs),'Preventivo SELL scaduto');
  fail(q?.walletVerified===true&&q?.samePool===true,'Quote/route o wallet non verificati');
  fail(finite(q?.slippageBps)&&q.slippageBps>=0&&q.slippageBps<=cfg.maxSlippageBps,'Slippage eccessivo');
  fail(finite(q?.priceImpactBps)&&q.priceImpactBps>=0&&q.priceImpactBps<=cfg.maxPriceImpactBps,'Price impact eccessivo');
  fail(finite(q?.gasUsd)&&q.gasUsd>0,'Gas non stimato');
  fail(finite(q?.roundTripCostUsd)&&q.roundTripCostUsd>=q?.gasUsd&&q.roundTripCostUsd<=cfg.maxRoundTripCostUsd,'Costo round-trip eccessivo o incompleto');
  fail(input.risk?.openPositions===0,'Una sola posizione operativa');
  fail(finite(input.risk?.dailyLossUsd)&&input.risk.dailyLossUsd>=0,'Contabilita perdite mancante');
  fail(input.risk?.rpcHealthy===true&&input.risk?.walletBalanceVerified===true,'Saldo/RPC non affidabili');
  fail(input.permission?.type==='read-only'&&input.permission?.signatureRequested!==true,'Delega o richiesta firma non consentita nel preflight');
  return Object.freeze({
   mode:'PAPER',chainId:CHAIN_ID,canSimulate:problems.length===0,
   canExecute:false,canApprove:false,requiresUserWalletSetup:true,
   decision:problems.length===0?'PAPER_ELIGIBLE':'WAIT',
   problems,limits:{...cfg},
   disclaimer:'Test preliminare: non garantisce vendibilita futura, esecuzione o profitto.'
  });
 }
 return Object.freeze({CHAIN_ID,RULES,verify});
});
