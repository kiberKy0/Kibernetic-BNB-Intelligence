/* Kibernetic AutoSwap BNB: rules and PAPER assessment ONLY.
 * No signing, no transaction methods, no approvals, no unattended live execution.
 * Security principle: unspecified parameters always BLOCK, never silently default to spending.
 */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.KiberBnbAutoSwapPolicy=api;
})(typeof window==='object'?window:typeof globalThis==='object'?globalThis:null,function(){
 'use strict';
 const ADDRESS=/^0x[a-f0-9]{40}$/i;
 const CHAIN_ID=56;
 const DEFAULT=Object.freeze({
  mode:'PAPER',chainId:56,allowedTokenAddresses:[],maxCapitalUsd:0,maxPerSwapUsd:0,
  maxDailyLossUsd:0,maxOpenPositions:1,minLiquidityUsd:100000,
  maxSlippageBps:50,maxPriceImpactBps:50,expiryIso:'',strategy:'DONCHIAN_20_RETEST',
  liveAuthorization:null,executionEnabled:false
 });
 const isAddress=x=>ADDRESS.test(String(x||''));
 const n=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
 const cleanList=x=>Array.isArray(x)?[...new Set(x.filter(isAddress).map(x=>x.toLowerCase()))].slice(0,20):[];
 const clampMoney=x=>Math.round(x*100)/100;
 function configure(raw={}){
  const cfg={...DEFAULT};
  cfg.allowedTokenAddresses=cleanList(raw.allowedTokenAddresses);
  for(const key of ['maxCapitalUsd','maxPerSwapUsd','maxDailyLossUsd']){
   const v=n(raw[key]);cfg[key]=v!==null&&v>=0&&v<=1e7?clampMoney(v):0;
  }
  cfg.maxOpenPositions=n(raw.maxOpenPositions)&&Number.isInteger(raw.maxOpenPositions)&&raw.maxOpenPositions>=1&&raw.maxOpenPositions<=10?raw.maxOpenPositions:1;
  cfg.minLiquidityUsd=n(raw.minLiquidityUsd)&&raw.minLiquidityUsd>=100000?raw.minLiquidityUsd:100000;
  cfg.maxSlippageBps=n(raw.maxSlippageBps)&&raw.maxSlippageBps>0&&raw.maxSlippageBps<=100?Math.floor(raw.maxSlippageBps):50;
  cfg.maxPriceImpactBps=n(raw.maxPriceImpactBps)&&raw.maxPriceImpactBps>0&&raw.maxPriceImpactBps<=100?Math.floor(raw.maxPriceImpactBps):50;
  const expiration=typeof raw.expiryIso==='string'?Date.parse(raw.expiryIso):NaN;
  cfg.expiryIso=Number.isFinite(expiration)?new Date(expiration).toISOString():'';
  // Never deserialize a permissions token or live flag from localStorage or UI.
  cfg.mode='PAPER';cfg.liveAuthorization=null;cfg.executionEnabled=false;
  return cfg;
 }
 function validate(config,now=Date.now()){
  const p=configure(config),fail=[];
  if(p.chainId!==CHAIN_ID)fail.push('Solo BNB Smart Chain (56).');
  if(!p.allowedTokenAddresses.length)fail.push('Seleziona almeno un contratto token nella lista consentita.');
  if(!(p.maxCapitalUsd>0))fail.push('Definisci il budget massimo operativo.');
  if(!(p.maxPerSwapUsd>0&&p.maxPerSwapUsd<=p.maxCapitalUsd))fail.push('L’importo massimo per swap deve essere positivo e non superare il budget.');
  if(!(p.maxDailyLossUsd>0&&p.maxDailyLossUsd<=p.maxCapitalUsd))fail.push('Definisci lo stop giornaliero entro il budget.');
  if(!p.expiryIso||Date.parse(p.expiryIso)<=now)fail.push('Imposta una scadenza futura delle istruzioni.');
  return {readyForPaper:fail.length===0,issues:fail,policy:p,executionEnabled:false,requiresWalletPermission:true};
 }
 function assess(config,context={},now=Date.now()){
  const review=validate(config,now),p=review.policy;
  const base={mode:'PAPER',executionEnabled:false,willSign:false,willSendTransaction:false,
    decision:'WAIT',reason:'',policyReady:review.readyForPaper};
  if(!review.readyForPaper)return {...base,reason:review.issues.join(' ')};
  if(context.chainId!==CHAIN_ID)return {...base,reason:'Chain 56 non confermata nel campione.'};
  const token=String(context.tokenAddress||'').toLowerCase();
  if(!p.allowedTokenAddresses.includes(token))return {...base,reason:'Token non autorizzato dalla lista consentita.'};
  if(context.walletPermissionGranted===true)return {...base,reason:'Deleghe wallet non gestite da questa simulazione: nessun ordine verrà firmato.'};
  if(context.poolVerified!==true||context.samePool!==true)return {...base,reason:'Pool/contratto non verificati o quote e candele appartengono a pool diverse.'};
  if(!Number.isFinite(context.liquidityUsd)||context.liquidityUsd<p.minLiquidityUsd)return {...base,reason:'Liquidità insufficiente o non verificabile.'};
  if(!Number.isFinite(context.quoteTimestamp)||now-context.quoteTimestamp>30000||context.quoteTimestamp>now+10000)
   return {...base,reason:'Quote eseguibili assenti o più vecchie di 30 secondi.'};
  if(!Number.isFinite(context.slippageBps)||context.slippageBps>p.maxSlippageBps||context.slippageBps<0)
   return {...base,reason:'Slippage stimato oltre il limite.'};
  if(!Number.isFinite(context.priceImpactBps)||context.priceImpactBps>p.maxPriceImpactBps||context.priceImpactBps<0)
   return {...base,reason:'Impatto sul prezzo oltre il limite.'};
  if(context.tokenSellabilityVerified!==true||context.tokenSecurityVerified!==true)
   return {...base,reason:'Vendibilità e rischi del contratto non verificati.'};
  if(!Number.isFinite(context.dailyLossUsd)||context.dailyLossUsd<0||context.dailyLossUsd>=p.maxDailyLossUsd)
   return {...base,reason:'Stop giornaliero raggiunto o contabilità perdite mancante.'};
  if(!Number.isInteger(context.openPositions)||context.openPositions<0||context.openPositions>=p.maxOpenPositions)
   return {...base,reason:'Limite posizioni aperte raggiunto o non verificato.'};
  if(!context.strategy||context.strategy.status!=='CANDIDATO_DIDATTICO'||context.strategy.executionEnabled!==false)
   return {...base,reason:'Strategia Donchian non confermata su candele reali chiuse.'};
  const size=Math.min(p.maxPerSwapUsd,p.maxCapitalUsd);
  return {...base,decision:'PAPER_CANDIDATE',paperNotionalUsd:size,
   reason:'Condizioni teoriche coerenti. Solo scenario su carta: non dispone di delega verificata, preventivo DEX eseguibile o motore H24.'};
 }
 return Object.freeze({CHAIN_ID,DEFAULT,configure,validate,assess});
});
