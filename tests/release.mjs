// Byte-for-byte parity plus a real offline browser check.
import {checkPack} from './pack.mjs'
import {run} from './engines.mjs'
const {path,keys}=checkPack(process.argv.includes('--press-proof'))
if(!process.argv.includes('--bytes-only'))await run('chromium',path,true,keys)

