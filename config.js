const {
    Connection,
    Keypair,
    PublicKey,
    clusterApiUrl
} = require('@solana/web3.js')
const bs58 = require('bs58')
const {
    Currency,
    Token,
    TxVersion,
    TOKEN_PROGRAM_ID,
    LOOKUP_TABLE_CACHE,
} = require('@raydium-io/raydium-sdk')

require('dotenv').config({ path: `.env.mainnet` })


const connection = new Connection(process.env.RPC_ENDPOINT, {
    wsEndpoint: process.env.RPC_WEBSOCKET_ENDPOINT,
    commitment: process.env.COMMITMENT_LEVEL,
  });

const myKeyPair = Keypair.fromSecretKey(new Uint8Array(bs58.decode(process.env.PRIVATE_KEY)));

const makeTxVersion = TxVersion.V0;

const addLookupTableInfo = LOOKUP_TABLE_CACHE;

const DEFAULT_TOKEN = {
    'SOL': new Currency(9, 'USDC', 'USDC'),
    'WSOL': new Token(TOKEN_PROGRAM_ID, new PublicKey('So11111111111111111111111111111111111111112'), 9, 'WSOL', 'WSOL'),
    'KSPR': new Token(TOKEN_PROGRAM_ID, new PublicKey('4KQ2vqoAMwvo9qDtpxLdcURBuDkW1DVxcHgoxpEJNGDV'), 6, 'KSPR', 'KSPR'),
    'PLLE': new Token(TOKEN_PROGRAM_ID, new PublicKey('BHEJ7icZwFFDkDssoeULp288DNHkPAJwf4PZCMmRMkRk'), 6, 'PLLE', 'PLLE')
}

module.exports = {
    connection,
    myKeyPair,
    makeTxVersion,
    addLookupTableInfo,
    DEFAULT_TOKEN
};