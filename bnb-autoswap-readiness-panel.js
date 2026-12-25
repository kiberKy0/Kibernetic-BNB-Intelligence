/* Additive readiness UI for IA Finance > BNB, no wallet access / no external calls. */
(()=>{
'use strict';
const boot=()=>{
 if(document.getElementById('kiberAutoSwapReadiness'))return true;
 const previous=document.getElementById('kiberAutoSwapPanel');
 if(!previous)return false;
 const node=document.createElement('details');
 node.id='kiberAutoSwapReadiness';
 node.style.cssText='margin:10px 0;padding:12px;border:1px solid #4d86ad;border-radius:12px;background:#102347;color:#e9f8ff;font:13px system-ui,sans-serif;line-height:1.55';
 const summary=document.createElement('summary');summary.textContent='Kiber BNB · Preflight MetaMask / DEX · PREPARAZIONE';
 summary.style.cssText='font-weight:750;cursor:pointer';node.append(summary);
 const body=document.createElement('div');body.style.marginTop='12px';
 const lines=[
  'RETE: BNB Smart Chain 56. Nessuna transazione reale.',
  'CAPITALE: $20 di riferimento; $12 swap, $4 riserva, $4 BNB gas.',
  'POOL: $150.000-$500.000; progetto attivo e storico minimo.',
  'PRE-SWAP: contratto e vendibilita, quote BUY/SELL, gas, slippage, price impact.',
  'AUTOMAZIONE: richiede adattatori live, esecutore persistente, registro e autorizzazioni limitate MetaMask.',
  'STATO: PAPER / WAIT finche i controlli reali non sono completati.'
 ];
 const ul=document.createElement('ul');
 for(const item of lines){const li=document.createElement('li');li.textContent=item;ul.append(li)}body.append(ul);
 const status=document.createElement('p');status.setAttribute('role','status');
 status.textContent=window.KiberBnbAutoSwapPreflight?'Modulo preflight caricato: chiuso di default, nessuna delega o chiave memorizzata.':'Modulo preflight non disponibile: NON ATTIVO.';
 body.append(status);node.append(body);
 previous.insertAdjacentElement('afterend',node);return true;
 };
 if(boot())return;
 const obs=new MutationObserver(()=>{if(boot())obs.disconnect()});
 obs.observe(document.body,{childList:true,subtree:true});
})();
