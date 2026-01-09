const {
    Liquidity,
    LIQUIDITY_STATE_LAYOUT_V4,
    MARKET_STATE_LAYOUT_V3,
    LiquidityPoolKeys,
    LiquidityStateV4,
    jsonInfo2PoolKeys,
    buildSimpleTransaction,
    TOKEN_PROGRAM_ID,
    MAINNET_PROGRAM_ID,
    DEVNET_PROGRAM_ID,
    Market,
    Token,
    TokenAmount,
    Percent
} = require('@raydium-io/raydium-sdk');

const {
    Keypair,
    VersionedTransaction,
    PublicKey,
    Connection
} = require('@solana/web3.js')

const BN = require('bn.js');
const bs58 = require('bs58')
const fs = require('fs')
const path = require('path')

const {
    connection,
    myKeyPair,
    DEFAULT_TOKEN,
    makeTxVersion,
    addLookupTableInfo
} = require('../config.js')

const {
    getWalletTokenAccount,
    retrieveTokenValueByAddress
} = require('./util.js');

const { getAssociatedTokenAddressSync, AccountLayout } = require('@solana/spl-token');


const RAYDIUM_LIQUIDITY_PROGRAM_ID_V4 = MAINNET_PROGRAM_ID.AmmV4;
const OPENBOOK_PROGRAM_ID = MAINNET_PROGRAM_ID.OPENBOOK_MARKET;
const QUOTE_AMOUNT = 0.1;
const quoteToken = DEFAULT_TOKEN.WSOL;
const TAKE_PROFIT = 50;
const STOP_LOSS = 30;
const MINT_LIST_REFERESH_INTERVAL = 20000;
const AUTO_SELL = true;
const MAX_SELL_RETRIES = 5;
const MIN_POOL_SIZE = 1

let mintList;
let walletList;
let quoteTokenAssociatedAddress;
let existingLiquidityPools = new Set();
let existingTokenAccounts = new Map();
let existingOpenBookMarkets = new Set();
let quoteMinPoolSizeAmount = new TokenAmount(DEFAULT_TOKEN.WSOL, MIN_POOL_SIZE, false);

function loadMintList() {
    const data = fs.readFileSync(path.join(__dirname, "..", 'mint-list.txt'), 'utf-8');
    mintList = data
      .split('\n')
      .map((a) => a.trim())
      .filter((a) => a);
  
    if (mintList.length != 0) {
     console.log(`Loaded snipe list: ${mintList.length}`);
    }
}

function loadWalletList() {
  const data = fs.readFileSync(path.join(__dirname, "..", "wallets.txt"), "utf8");
  walletList = data
    .split('\n')
    .map((a) => a.trim())
    .filter((a) => a);
  
  if (walletList.length != 0) {
    console.log(`Loaded wallet list: ${walletList.length}`);
  }
}

async function checkWallet() {
  const walletTokenAccounts = await getWalletTokenAccount(connection, myKeyPair.publicKey);
  for (const ta of walletTokenAccounts) {
    existingTokenAccounts.set(ta.accountInfo.mint.toString(), {
      mint: ta.accountInfo.mint,
      address: ta.pubkey
    });
  }

  const tokenAccount = walletTokenAccounts.find((acc) => acc.accountInfo.mint.toString() === quoteToken.mint.toString());

  if (!tokenAccount) {
    throw new Error(`No ${quoteToken.symbol} token account found in wallet: ${wallet.publicKey}`);
  }

  quoteTokenAssociatedAddress = tokenAccount.pubkey;
}

function saveTokenAccount(mint, accountData) {
  const ata =  getAssociatedTokenAddressSync(mint, myKeyPair.publicKey);
  const tokenAccount = {
    address: ata,
    mint: mint,
    market: {
      bids: accountData.bids,
      asks: accountData.asks,
      eventQueue: accountData.eventQueue
    }
  }
  existingTokenAccounts.set(mint.toString(), tokenAccount);
  return tokenAccount;
}

function createPoolKeys(
    id,
    accountData,
    minimalMarketLayoutV3,
  ) {
    return {
      id,
      baseMint: accountData.baseMint,
      quoteMint: accountData.quoteMint,
      lpMint: accountData.lpMint,
      baseDecimals: accountData.baseDecimal.toNumber(),
      quoteDecimals: accountData.quoteDecimal.toNumber(),
      lpDecimals: 5,
      version: 4,
      programId: RAYDIUM_LIQUIDITY_PROGRAM_ID_V4,
      authority: Liquidity.getAssociatedAuthority({
        programId: RAYDIUM_LIQUIDITY_PROGRAM_ID_V4,
      }).publicKey,
      openOrders: accountData.openOrders,
      targetOrders: accountData.targetOrders,
      baseVault: accountData.baseVault,
      quoteVault: accountData.quoteVault,
      marketVersion: 3,
      marketProgramId: accountData.marketProgramId,
      marketId: accountData.marketId,
      marketAuthority: Market.getAssociatedAuthority({
        programId: accountData.marketProgramId,
        marketId: accountData.marketId,
      }).publicKey,
      marketBaseVault: accountData.baseVault,
      marketQuoteVault: accountData.quoteVault,
      marketBids: minimalMarketLayoutV3.bids,
      marketAsks: minimalMarketLayoutV3.asks,
      marketEventQueue: minimalMarketLayoutV3.eventQueue,
      withdrawQueue: accountData.withdrawQueue,
      lpVault: accountData.lpVault,
      lookupTableAccount: PublicKey.default,
    };
  }
async function sell(accountId, mint, amount, value) {
  let retries = 0;

  do {
    try {
      const tokenAccount = existingTokenAccounts.get(mint.toString());
      if(!tokenAccount) {
        return true;
      }

      if(!tokenAccount.poolKeys) {
        console.log(mint, "No pool keys found.");
        continue;
      }

      if(amount === 0) {
        console.log("Empty balance, can't sell.");
        return true;
      }

      if(tokenAccount.buyValue === undefined) return true;

      const netChange = (value - tokenAccount.buyValue) * 100 / tokenAccount.buyValue ;
      if(netChange > STOP_LOSS && netChange < TAKE_PROFIT) return false;

      const outputToken = DEFAULT_TOKEN.WSOL;
      const slippage = new Percent(1, 100);
      const inputToken = new Token(TOKEN_PROGRAM_ID, new PublicKey(tokenAccount.mint), tokenAccount.poolKeys.baseDecimals);
      const inputTokenAmount = new TokenAmount(inputToken, amount)
      // const inputTokenAmount = new TokenAmount(Token.WSOL, new BN(10).pow(new BN(8)))
          // -------- step 1: coumpute amount out --------
      const { amountOut, minAmountOut } = Liquidity.computeAmountOut({
          poolKeys: tokenAccount.poolKeys,
          poolInfo: await Liquidity.fetchInfo({ connection, poolKeys: tokenAccount.poolKeys }),
          amountIn: inputTokenAmount,
          currencyOut: outputToken,
          slippage: slippage,
      })
      console.log('amountOut:', amountOut.toFixed(), '  minAmountOut: ', minAmountOut.toFixed())
      console.log("aftercomputetime", Math.floor(new Date().getTime() / 1000) )
      // -------- step 2: create instructions by SDK function --------
      const walletTokenAccounts = await getWalletTokenAccount(connection, myKeyPair.publicKey);
      const { innerTransactions } = await Liquidity.makeSwapInstructionSimple({
          connection,
          poolKeys:tokenAccount.poolKeys,
          userKeys: {
              tokenAccounts: walletTokenAccounts,
              owner: myKeyPair.publicKey,
          },
          amountIn: inputTokenAmount,
          amountOut: minAmountOut,
          fixedSide: 'in',
          makeTxVersion,
      })
  
      // return txids
      const willSendTx = await buildSimpleTransaction({
          connection,
          makeTxVersion,
          payer: myKeyPair.publicKey,
          innerTransactions,
          addLookupTableInfo: addLookupTableInfo,
      })
  
      const txids = [];
      for (const iTx of willSendTx) {
          if (iTx instanceof VersionedTransaction) {
              iTx.sign([myKeyPair]);
              txids.push(await connection.sendTransaction(iTx, { skipPreflight: true }));
          } else {
              txids.push(await connection.sendTransaction(iTx, [myKeyPair], { skipPreflight: true }));
          }
      }
      console.log("sendtxtime", Math.floor(new Date().getTime() / 1000) );
      console.log("selled for ", myKeyPair.publicKey);
      console.log("sell txids : ", txids);
      
    }catch(e) {
      console.log(mint, " Failed to sell token, retry ", retries);
      retries++;
    }
  }while(retries < MAX_SELL_RETRIES);
  return true;
}

async function buy(id, poolState) {

    try {
        let tokenAccount =  existingTokenAccounts.get(poolState.baseMint.toString());
        
        if(!tokenAccount) {
          const marketId = poolState.marketId;
          const marketAccount = await connection.getAccountInfo(marketId);
          if (marketAccount === null) throw Error(' get market info error');
          const marketInfo = MARKET_STATE_LAYOUT_V3.decode(marketAccount.data);
          tokenAccount = saveTokenAccount(poolState.baseMint, marketInfo);
        }
        
        let poolKeys = createPoolKeys(id, poolState, tokenAccount.market);
        tokenAccount.poolKeys = poolKeys;

        const myPublicKey = myKeyPair.publicKey
        // const quoteMinPoolSizeAmount = new TokenAmount(quoteToken, MIN_POOL_SIZE, false);
        const walletTokenAccounts = await getWalletTokenAccount(connection, myPublicKey)
    
        console.log("baseMint", poolState.baseMint);
        const outputToken = new Token(TOKEN_PROGRAM_ID, new PublicKey(poolState.baseMint), poolState.baseDecimal.toNumber());
        const slippage = new Percent(1, 100)
        const inputTokenAmount = new TokenAmount(Token.WSOL, new BN(Math.round(QUOTE_AMOUNT * 1e9)))
        // const inputTokenAmount = new TokenAmount(Token.WSOL, new BN(10).pow(new BN(8)))
            // -------- step 1: coumpute amount out --------
        const { amountOut, minAmountOut } = Liquidity.computeAmountOut({
            poolKeys: poolKeys,
            poolInfo: await Liquidity.fetchInfo({ connection, poolKeys }),
            amountIn: inputTokenAmount,
            currencyOut: outputToken,
            slippage: slippage,
        })
        console.log('amountOut:', amountOut.toFixed(), '  minAmountOut: ', minAmountOut.toFixed())
        console.log("aftercomputetime", Math.floor(new Date().getTime() / 1000) )
        // -------- step 2: create instructions by SDK function --------
        const { innerTransactions } = await Liquidity.makeSwapInstructionSimple({
            connection,
            poolKeys,
            userKeys: {
                tokenAccounts: walletTokenAccounts,
                owner: myPublicKey,
            },
            amountIn: inputTokenAmount,
            amountOut: minAmountOut,
            fixedSide: 'in',
            makeTxVersion,
        })
    
        // return txids
        const willSendTx = await buildSimpleTransaction({
            connection,
            makeTxVersion,
            payer: myPublicKey,
            innerTransactions,
            addLookupTableInfo: addLookupTableInfo,
        })
    
        const txids = [];
        for (const iTx of willSendTx) {
            if (iTx instanceof VersionedTransaction) {
                iTx.sign([myKeyPair]);
                txids.push(await connection.sendTransaction(iTx, { skipPreflight: true }));
            } else {
                txids.push(await connection.sendTransaction(iTx, [myKeyPair], { skipPreflight: true }));
            }
        }

        const basePromise = connection.getTokenAccountBalance(poolState.baseVault);
        const quotePromise =  connection.getTokenAccountBalance(poolState.quoteVault);

        await Promise.all([basePromise, quotePromise]);

        const baseValue = await basePromise;
        const quoteValue = await quotePromise;
        
        if(baseValue.value.uiAmount && quoteValue.value.uiAmount) {
          tokenAccount.buyValue = quoteValue.value.uiAmount / baseValue.value.uiAmount;
        }

        console.log("sendtxtime", Math.floor(new Date().getTime() / 1000) )
        console.log("swapped for ", myPublicKey)
        console.log("txids : ", txids)
    } catch (error) {
        console.error('Error occured while buying on this pool - ', id.toString());
    }
    
}

async function processPool(id, poolState){
    // if(!mintList.includes(poolState.baseMint.toString())){
    //     return;
    // }

    console.log("poolId", id.toString());
    await buy(id, poolState);
}
async function  runListener() {
    console.log("begin")
    loadMintList();
    console.log("start");
    const runTimestamp = Math.floor(new Date().getTime() / 1000);
    console.log("timestamp", runTimestamp);

    const raydiumSubscriptionId = connection.onProgramAccountChange(
        RAYDIUM_LIQUIDITY_PROGRAM_ID_V4,
        async (updatedAccountInfo) => {
          const key = updatedAccountInfo.accountId.toString();
          const poolState = LIQUIDITY_STATE_LAYOUT_V4.decode(updatedAccountInfo.accountInfo.data);
          const poolOpenTime = parseInt(poolState.poolOpenTime.toString());
          const existing = existingLiquidityPools.has(key);
          if (poolOpenTime > runTimestamp && !existing) {
            console.log("poolopen", poolOpenTime);
            console.log('gettime', Math.floor(new Date().getTime() / 1000));
            existingLiquidityPools.add(key);
            const _ = processPool(updatedAccountInfo.accountId, poolState);
          }
        },
        connection.commitment,
        [
          { dataSize: LIQUIDITY_STATE_LAYOUT_V4.span },
          {
            memcmp: {
              offset: LIQUIDITY_STATE_LAYOUT_V4.offsetOf('quoteMint'),
              bytes: quoteToken.mint.toBase58(),
            },
          },
          {
            memcmp: {
              offset: LIQUIDITY_STATE_LAYOUT_V4.offsetOf('marketProgramId'),
              bytes: OPENBOOK_PROGRAM_ID.toBase58(),
            },
          },
          {
            memcmp: {
              offset: LIQUIDITY_STATE_LAYOUT_V4.offsetOf('status'),
              bytes: bs58.encode([6, 0, 0, 0, 0, 0, 0, 0]),
            },
          },
        ],
    );

    const walletSubscriptionId = connection.onProgramAccountChange(
      TOKEN_PROGRAM_ID,
      async (updatedAccountInfo) => {
        const accountData = AccountLayout.decode(updatedAccountInfo.accountInfo.data);
        if(updatedAccountInfo.accountId.equals(quoteTokenAssociatedAddress)){
          return;
        }
        let completed = false;
        while(!completed) {
          setTimeout(() => {}, 1000);
          const curValue = await retrieveTokenValueByAddress(accountData.mint.toBase58());
          if (curValue) {
            console.log(accountData.mint, `CurrentPrice: ${curValue} SOL`);
            completed = await sell(updatedAccountInfo.accountId, accountData.mint, accountData.amount, curValue );
          }
        }
      },
      connection.commitment,
      [
        {
          dataSize: 165,
        },
        {
          memcmp: {
            offset: 32,
            bytes: myKeyPair.publicKey.toBase58(),
          },
        },
      ],
    );

}

runListener();

