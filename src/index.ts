import { gsap } from 'gsap'
import Debug from '@substrate-system/debug'
const debug = Debug()

debug('hello typescript')

/**
 * @see {@link https://gsap.com/resources/get-started/ | GSAP docs}
 *
 * > Properties like `filter` and `boxShadow` are CPU-intensive for browsers
 * > to render.
 */

gsap.to('.box', {
    duration: 2,
    // x: 200,  // default is px
    // x: "+=200" // relative values
    x: '40vw',  // any CSS units
    scale: 1.4,
    background: 'blue',
    rotation: 360,  // degrees
    // rotation: '1.25rad' // use radians
})
