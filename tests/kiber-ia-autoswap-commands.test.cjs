const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const script=fs.readFileSync(path.join(__dirname,'..','kiber-platform-control.js'),'utf8');
function env(){
 const clicks={wallet:0,connect:0,refresh:0};
 const panel={open:false,scrollIntoView(){this.visible=true}};
 const walletMini={hidden:true};
 const walletToggle={click(){clicks.wallet++;walletMini.hidden=false}};
 const connect={click(){clicks.connect++}};
 const refresh={disabled:false,click(){clicks.refresh++}};
 const ids={kiberAutoSwapPanel:panel,kcdRefresh:refresh};
 const parent={walletMini,walletBalanceToggle:walletToggle,walletConnect:connect,walletRefresh:refresh};
 const doc={getElementById:id=>ids[id]||null,querySelector:()=>null};
 const memory={getItem:()=>null};
 const core={configure:raw=>({maxCapitalUsd:0,maxPerSwapUsd:0,maxDailyLossUsd:0,allowedTokenAddresses:[],...raw}),validate:()=>({issues:['Aggiungi i contratti autorizzati']})};
 const ctx={document:doc,window:{parent:{document:{getElementById:id=>parent[id]||null}},KiberBnbAutoSwapPolicy:core},localStorage:memory};
 vm.runInNewContext(script,ctx,{filename:'kiber-platform-control.js'});
 return{control:ctx.window.KiberPlatformControl,clicks,panel,walletMini};
}
test('opens AutoSwap in the existing BNB application',()=>{
 const e=env(),cmd=e.control.match('Kiber apri AutoSwap');
 assert.equal(cmd.kind,'autoswap-open');
 const res=e.control.execute(cmd);
 assert.equal(res.handled,true);assert.equal(e.panel.open,true);assert.equal(res.message.includes('NON sono attivi'),true);
});
test('AutoSwap status does not invent an H24 executor',()=>{
 const e=env();const cmd=e.control.match('stato AutoSwap');
 assert.equal(cmd.kind,'autoswap-status');
 const out=e.control.execute(cmd);
 assert.match(out.message,/SOLO SIMULAZIONE/);
 assert.match(out.message,/Nessun motore di esecuzione H24/);
});
test('wallet connect uses only the existing read-only parent wallet UI',()=>{
 const e=env();const cmd=e.control.match('collega MetaMask');assert.equal(cmd.kind,'wallet-connect');
 const out=e.control.execute(cmd);assert.equal(e.clicks.wallet,1);assert.equal(e.clicks.connect,1);
 assert.match(out.message,/sola lettura/);
});
test('buy request never sends a transaction or returns a success receipt',()=>{
 const e=env();const cmd=e.control.match('compra 12 dollari in BNB');assert.equal(cmd.kind,'autoswap-trade-request');
 const result=e.control.execute(cmd);assert.equal(result.handled,true);assert.match(result.message,/NON ho inviato ordini/);assert.equal(e.panel.open,true);
});
test('named token buys are treated as swap intents, not cloud explanations',()=>{
 const e=env();const cmd=e.control.match('compra 12 dollari in SKYAI');
 assert.equal(cmd.kind,'autoswap-trade-request');const out=e.control.execute(cmd);
 assert.match(out.message,/NON ho inviato ordini/);assert.equal(e.panel.open,true);
});
test('live activation command cannot enable the bot',()=>{
 const e=env();const cmd=e.control.match('avvia il bot');assert.equal(cmd.kind,'autoswap-control-request');
 const res=e.control.execute(cmd);assert.match(res.message,/Non ho avviato/);
});
test('updates existing dashboard through refresh control',()=>{
 const e=env();const cmd=e.control.match('aggiorna dati del mercato');assert.equal(cmd.kind,'refresh-data');
 e.control.execute(cmd);assert.equal(e.clicks.refresh,1);
});
test('unknown commands are never used as arbitrary JavaScript',()=>{
 const e=env();assert.equal(e.control.match('esegui codice javascript arbitrario'),null);
});
