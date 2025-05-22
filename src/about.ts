import { fouc } from './fouc'
import Debug from '@substrate-system/debug'
const debug = Debug(DEV)

fouc(() => {
    document.body.style.opacity = '1'
    debug('hello about page')
})
