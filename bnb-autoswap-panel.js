/* AutoSwap setup UI. Stores ONLY non-secret policy instructions in this browser.
 * No signing, sending transactions, or switching on live execution.
 */
(()=>{
'use strict';
const Core=window.KiberBnbAutoSwapPolicy;
if(!Core)return;
const STORE='kibernetic_bnb_autoswap_policy_paper_v1';
const styles=document.createElement('style');styles.id='kiberAutoSwapPaperStyles';
styles.textContent=[
 '#kiberAutoSwapPanel{border:1px solid #2dbad4;border-radius:16px;background:linear-gradient(135deg,#102858,#171a50);color:#eafaff;margin:12px 0;padding:0 12px}',
 '#kiberAutoSwapPanel>summary{cursor:pointer;min-height:44px;padding:12px 2px;font-size:13px;font-weight:800;line-height:1.55}',
 '#kiberAutoSwapPanel .ka-body{border-top:1px solid #4168a0;padding:12px 2px;font-size:12px;line-height:1.55}',
 '#kiberAutoSwapPanel .ka-warning{padding:10px;background:#1a335f;border:1px solid #5b85bb;border-radius:9px;color:#e3f7ff}',
 '#kiberAutoSwapPanel .ka-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}',
 '#kiberAutoSwapPanel label{display:block;color:#b5dbf5;font-weight:700;font-size:12px}',
 '#kiberAutoSwapPanel input{box-sizing:border-box;width:100%;margin-top:5px;border:1px solid #5b82bd;border-radius:8px;min-height:40px;padding:8px;background:#0b1c42;color:white;font:inherit}',
 '#kiberAutoSwapPanel .ka-buttons{display:flex;gap:8px;flex-wrap:wrap;margin:11px 0}',
 '#kiberAutoSwapPanel button{border:1px solid #5ba6cc;border-radius:9px;padding:10px 12px;background:#175087;color:#eefaff;font-weight:800}',
 '#kiberAutoSwapPanel button[type=reset]{background:#263453}',
 '#kiberAutoSwapPanel .ka-result{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;border-radius:9px;background:#091b39;padding:10px;color:#e3f4ff}',
 '#kiberAutoSwapPanel a{color:#8cecff;text-decoration:underline}',
 '#kiberAutoSwapPanel .ka-warning strong{color:#9df4ff}'
].join('');
document.head.appendChild(styles);
const node=(tag,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x};
const stored=()=>{
 try{return Core.configure(JSON.parse(localStorage.getItem(STORE)||'null')||{})}
 catch{return Core.configure()}
};
function mount(){
 if(document.getElementById('kiberAutoSwapPanel'))return true;
 const root=document.getElementById('kiberCompactDashboard');
 const anchor=document.getElementById('kiberBnbSpecHome')||root?.querySelector('.kcd-external-source');
 if(!root||!anchor)return false;
 const el=document.createElement('details');el.id='kiberAutoSwapPanel';
 el.setAttribute('aria-label','AutoSwap BNB: istruzioni e simulazione senza ordini');
 el.appendChild(node('summary','AutoSwap BNB · Configura regole · SOLO SIMULAZIONE'));
 const body=node('div','','ka-body');
 const warn=node('p','SOLO SIMULAZIONE. Nessun acquisto o vendita automatica è attivo. Salvare queste regole NON concede permessi a MetaMask e NON attiva il bot H24.','ka-warning');
 body.append(warn);
 body.append(node('p','Obiettivo: autorizzare in futuro un algoritmo a operare solo entro un budget, su contratti approvati, con stop giornaliero e scadenza. La firma iniziale dovrà essere effettuata direttamente nel wallet, dopo verifica delle Advanced Permissions ERC-7715 e del supporto Android.'));
 const form=document.createElement('form');form.autocomplete='off';
 const grid=node('div','','ka-grid');
 const fields=[
  ['maxCapitalUsd','Budget massimo (USD)','number','0.01'],
  ['maxPerSwapUsd','Massimo per swap (USD)','number','0.01'],
  ['maxDailyLossUsd','Stop perdita giornaliera (USD)','number','0.01'],
  ['expiryIso','Scadenza istruzioni','datetime-local',''],
  ['allowedTokenAddresses','Contratti BNB Chain ammessi (0x..., separati da virgola)','text','']
 ];
 const inputs={};
 for(const [key,label,type,step] of fields){
  const cell=node('label',label);const input=document.createElement('input');input.name=key;input.type=type;
  if(step)input.step=step;
  if(type==='number')input.min='0';
  if(key==='allowedTokenAddresses')input.placeholder='0x... , 0x...';
  cell.append(input);grid.append(cell);inputs[key]=input;
 }
 form.append(grid);
 const buttons=node('div','','ka-buttons');
 const save=node('button','Salva regole locali');save.type='submit';
 const clear=node('button','Azzera');clear.type='reset';
 buttons.append(save,clear);form.append(buttons);
 const report=node('p','Nessuna delega MetaMask autorizzata. Trading reale disattivato.','ka-result');report.setAttribute('role','status');
 const info=node('p','Per operare senza conferme ripetute serviranno: un account o delega controllata, permessi con cap e scadenza, controllo delle pool, quotazioni e gas, un esecutore persistente indipendente dal telefono, registro transazioni e arresto di emergenza.');
 const docs=node('p','');
 const link=node('a','Documentazione ufficiale MetaMask: permessi avanzati');
 link.href='https://support.metamask.com/more-web3/dapps/advanced-permissions/';link.target='_blank';link.rel='noopener noreferrer';
 docs.append(link);
 body.append(form,report,info,docs);el.append(body);
 function fill(p){
  for(const name of ['maxCapitalUsd','maxPerSwapUsd','maxDailyLossUsd'])inputs[name].value=p[name]||'';
  inputs.expiryIso.value=p.expiryIso?p.expiryIso.slice(0,16):'';
  inputs.allowedTokenAddresses.value=p.allowedTokenAddresses.join(', ');
 }
 function status(p){
  const validation=Core.validate(p);
  report.textContent=validation.readyForPaper
   ?'REGOLE DI SIMULAZIONE VALIDE · '+p.allowedTokenAddresses.length+' contratti ammessi. Budget '+p.maxCapitalUsd+' USD; massimo swap '+p.maxPerSwapUsd+' USD; stop giornaliero '+p.maxDailyLossUsd+' USD.\nNessun ordine viene inviato. Per trading reale serve una delega verificata e un esecutore H24 ancora non attivato.'
   :'ATTESA · '+validation.issues.join(' ')+'\nNessuna autorizzazione MetaMask né invio di swap.';
 }
 fill(stored());status(stored());
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const raw={maxCapitalUsd:Number(inputs.maxCapitalUsd.value),
   maxPerSwapUsd:Number(inputs.maxPerSwapUsd.value),maxDailyLossUsd:Number(inputs.maxDailyLossUsd.value),
   expiryIso:inputs.expiryIso.value?new Date(inputs.expiryIso.value).toISOString():'',
   allowedTokenAddresses:inputs.allowedTokenAddresses.value.split(/[,\s;]+/).filter(Boolean)};
  const cleaned=Core.configure(raw);
  try{localStorage.setItem(STORE,JSON.stringify(cleaned))}catch{}
  fill(cleaned);status(cleaned);
 });
 form.addEventListener('reset',e=>{
  e.preventDefault();try{localStorage.removeItem(STORE)}catch{}
  fill(Core.configure());status(Core.configure());
 });
 anchor.insertAdjacentElement('afterend',el);
 return true;
}
function boot(){
 if(mount())return;
 const observer=new MutationObserver(()=>{if(mount())observer.disconnect()});
 observer.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
