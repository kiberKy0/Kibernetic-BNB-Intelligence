# Kiber IA Finance | BNB Chain AutoSwap preflight | 25 dicembre 2026

Questa PR prepara **la sezione BNB di IA Finance esistente** senza creare una nuova applicazione, senza modificare moduli di analisi non pertinenti, senza chiedere seed phrase e senza attivare transazioni.

## Stato attuale accertato nel repository
- Sono già disponibili `bnb-trading-core.js` con pipeline ANALIZZA-VERIFICA-CALCOLA-ESEGUE-MONITORA-REGISTRA e modalità paper predefinita.
- `bnb-autoswap-policy.js` e `bnb-autoswap-panel.js` sono strumenti di impostazione regole, non un esecutore.
- La UI del portafoglio legge saldo BNB/USDT/USDC; non deve acquisire o archiviare chiavi.
- `bnb-speculative-strategy.js` contiene una strategia educativa da validare fuori campione.
- La nuova libreria `bnb-autoswap-preflight.js` e il pannello indicano esplicitamente le verifiche ancora mancanti. Nessuna firma o ordine.

## Vincoli operativi concordati
- Esclusivamente BNB Smart Chain, chain ID 56, no ponti e no futures.
- Capitale di riferimento $20 gia in BNB, un token alla volta; notional massimo $12, riserva $4 USDC/altro stablecoin approvato, riserva $4 BNB gas (quote indicative; mantenere gas residuo).
- Pool attuale $150.000-$500.000, progetto attivo con almeno 30 giorni di storico.
- Prima di ogni ordine: tokenAddress verificato, codice e permessi auditati, controllo honeypot/tasse/blacklist, lock/liquidity provider, simulazione sell, quote BUY e SELL coerenti e fresche, stima on-chain gas, fee DEX, slippage, price impact e min-out.
- Validazione quantitativa del vantaggio atteso al netto di gas e fee. Notizie, trend settoriali e movimenti su bridge non equivalgono a flussi netti certi.

## Roadmap tecnica, non implementata da questa PR
1. Creare un servizio persistente con data feed DEX, RPC BSC e source timestamp espliciti, osservabilita, scheduler, limiti rate provider, health checks.
2. Implementare quote via router PancakeSwap SDK o route API con autenticazione e controlli di endpoint, *senza usare quote Spot Binance per l'esecuzione DEX*. Verificare su chainId 56 il router, il calldata, token, allowance, spender, min-out, expiry e simulazione EVM.
3. Per la sellability usare quote reverse e simulazioni EVM, NON una garanzia basata solo su rapporto buy/sell o un singolo servizio di sicurezza.
4. Adottare un account operativo isolato e permessi limitati ERC-7715/MetaMask Smart Accounts **solo se funzionalmente supportati dal dispositivo e dalla specifica rete/app**. Mai seed phrase in frontend, repository, chat o log. Niente approvazioni infinite.
5. Introdurre registro persistente con idempotenza, lock, nonce management, transazioni pending/reconciliation e blocco automatico per perdite, volatilita o dati stantii.
6. Verifica economica: il costo hosting H24 puo superare utili attesi su $20. Iniziare PAPER + notifiche, poi test con operazioni minime nel rispetto di autorizzazioni specifiche; LIVE solo dopo revisione indipendente.
7. Deploy solo dopo CI, test di integrazione su testnet e verifica manuale del pannello, senza scrivere credenziali su GitHub.

## Sicurezza
Il modulo preflight NON e una firma, NON testa davvero la rivendibilita, NON alimenta H24 e NON esegue swap. I risultati positivi derivano soltanto da adattatori futuri che dovranno produrre prove reali, non da bool inventati o input dal browser. La `canExecute` e sempre false.

Documentazione di riferimento:
- https://docs.metamask.com/smart-accounts-kit/concepts/advanced-permissions/
- https://docs.metamask.com/smart-accounts-kit/get-started/supported-networks/
- https://docs.pancakeswap.finance/trading-tools/building-trading-agents-on-pancakeswap-v3
