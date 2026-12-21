# AutoSwap BNB: automazione programmata con MetaMask, **non ancora live**

Data progetto: 21 dicembre 2026.

## Obiettivo dell'utente
Gestire scambi tra token BEP-20 della BNB Smart Chain (chainId 56) tramite MetaMask. Fornire una sola configurazione iniziale e lasciare al sistema automatizzato gli ordini successivi, anche a telefono spento. Il wallet attuale contiene già alcune posizioni, ma **nessun elenco o saldo è stato verificato** in questa fase.

## Situazione attuale del repository
- `bnb-trading-core.js` e `bnb-trading-panel.js`: fondamenta di analisi in sola lettura, nessuna autorizzazione né ordine on-chain.
- `bnb-speculative-strategy.js`: studio del breakout Donchian 20 + EMA 20/50 + retest. `executionEnabled:false`; rendimento e qualità predittiva non validati.
- `bnb-autoswap-policy.js`: nuovo motore *PAPER ONLY* con allowlist dei contratti, massimali finanziari e scadenza, blocco con dati obsoleti, pool incoerenti, rischio contratto non verificato o assenza di quote.
- `bnb-autoswap-panel.js`: pannello nella Home per configurare e salvare localmente **soltanto istruzioni non segrete**. Non interagisce con MetaMask né invia richieste a router o RPC.

## Architettura per abilitare l'esecuzione vera in futuro, soggetta ad autorizzazione
1. **Wallet/permessi**: verificare su device effettivo se MetaMask supporta ERC-7715 Advanced Permissions su BNB mainnet. Documentazione ufficiale: https://docs.metamask.com/smart-accounts-kit/development/get-started/supported-networks/ e https://support.metamask.com/more-web3/dapps/advanced-permissions/ . Un permesso limitato può consentire transazioni successive senza continue firme, ma serve una UI esplicita con autorizzazione revocabile, budget e scadenza on-chain.
2. **Autorizzazioni**: allowlist di token e router, cap di spesa giornaliero e complessivo, durata massima, revoca immediata e nessun accesso generalizzato ai fondi. Non richiedere mai frase seed o chiave privata del wallet principale; le approval ERC-20 normali non equivalgono a deleghe limitate sicure.
3. **Esecuzione continua**: un worker persistente separato dalla dashboard Vercel, per leggere quote DEX aggiornate, valutare spread/slippage/gas, verificare contro le policy e inviare ordini *solo dopo* aver ottenuto i permessi minimi necessari. I browser su Android e le funzioni HTTP Vercel non sono worker H24.
4. **Rischio e simulazione**: test storico senza lookahead, valutazione out-of-sample, paper trading continuo, deduplica degli ordini, controllo saldo e stato reale, stop al primo limite (loss cap, nonce errato, rilevazione di fonti stale, RPC fuori uso, slippage/price impact, anomalie honeypot).
5. **Registro**: salvare transazioni con hash, gas, valore stimato ed effettivo, tokenIn/tokenOut, motivo decisione, errori e revoche; riconciliare gli esiti on-chain prima di considerare un ordine eseguito.
6. **Meccanismo alternativo per ordini semplici**: PancakeSwap supporta limit orders su alcune coppie, eseguibili alle condizioni impostate dopo la prima autorizzazione MetaMask, senza costruire subito un bot personalizzato. Verificare coppie supportate, minimi e fee correnti: https://docs.pancakeswap.finance/trade/limit-orders

## Cosa **non** significa l'attuale interfaccia
- Salvare le regole non abilita trading live e non equivale a una delega ERC-7715.
- Le istruzioni nel browser non sono sincronizzate con un worker, un database o il wallet.
- Il `PAPER_CANDIDATE` restituito dal motore è un esito teorico, **non** un ordine pianificato e non conferma che la pool sia sicura.
- La strategia Donchian non dispone di dati di rendimento verificati, e non può promettere profitti.
- Mancano supporto reale Android alle advanced permissions, smart account/delega, worker H24, sistema completo di simulazione, router affidabile e registro di esecuzione.
- Nessuna transazione, approval, acquisto o vendita è stata autorizzata o eseguita.

## Istruzioni iniziali ancora da definire per l'attivazione
Budget massimo autorizzabile in USD o stabile equivalente, elenco degli indirizzi BEP-20 consentiti, importo massimo per swap, perdita netta massima al giorno, limite di posizioni, scadenza e possibilità di interrompere tutto. Non raccogliere parole di recupero, password, chiavi o token di autenticazione in chat.
