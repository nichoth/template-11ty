import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
// import { env } from './_data/config.js'
import Debug from '@substrate-system/debug'
const debug = Debug()

gsap.registerPlugin(SplitText, ScrollTrigger)

debug('hello typescript')

/**
 * @see {@link https://gsap.com/resources/get-started/ | GSAP docs}
 *
 * > Although GSAP can animate almost every CSS property, we recommend sticking
 * > to transforms and opacity when possible.
 * > Properties like `filter` and `boxShadow` are CPU-intensive for browsers
 * > to render.
 */

/**
 * Scroll trigger
 * https://gsap.com/docs/v3/Plugins/ScrollTrigger/
 *
 * https://youtu.be/X7IBa7vZjmo
 */

/**
 * Toggle actions
 *   - https://codepen.io/GreenSock/pen/LYVKWGo
 */

document.addEventListener('DOMContentLoaded', () => {
    debug('screen width', screen.width)

    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (query.matches) {
        debug('reduced motion', query)
        return
    }

    if (screen.width < 680) {
        debug('small screen')
        return
    }

    // debug('aaaaaaaaaa', import.meta)
    // debug('aaaaaaaaaa', import.meta.env)
    // debug('bbbbbbbbbbbb', window.DEV)
    debug('ccccccccccccccc', DEV)
    if (DEV) {
        debug('qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq')
    }
    // debug('dddddddddddddd', '' + MODE)
    // debug('aaaaaaaaaa', process.env)
    // debug('aaaaaaaaaaa', env.DEV)

    const text = new SplitText('h1:not(.visually-hidden)', { type: 'chars' })
    const chars = text.chars

    const g = gsap.from(chars, {
        yPercent: 130,
        stagger: 0.05,
        ease: 'back.out',
        duration: 1,
        scrollTrigger: {
            trigger: 'h1',
            scrub: true,
            start: 'top 60%',
            end: 'top 40%',
            markers: true,
            toggleActions: 'play pause pause pause',
            onLeave: () => {
                g.scrollTrigger?.disable(false)
            }
        }
    })

    // example
    // https://res.cloudinary.com/<your_cloud_name>/image/upload/f_auto,dpr_auto,w_auto/template-11ty.system.landing
    //
    // from my code:
    // https://res.cloudinary.com/dvbjyg3cm/image/upload/template-11ty.system.landing?_a=DATAg1ZUZAA0
    //

    // gsap.to('.box', {
    //     duration: 2,
    //     // x: 200,  // default is px
    //     // x: "+=200" // relative values
    //     x: '40vw',  // any CSS units
    //     scale: 1.4,
    //     background: 'blue',
    //     rotation: 360,  // degrees
    //     // rotation: '1.25rad' // use radians
    //     scrollTrigger: {
    //         trigger: '.box',
    //         start: 'top center',  // *play* when top edge hits center of viewport
    //         scrub: true,
    //         end: 'top 100px',  // *pause* 100px from the top of the viewport
    //         // 4 distinct toggle places -- onEnter, onLeave, onEnterBack, onLeaveBack
    //         // toggleActions: 'play pause resume pause'
    //     }
    // })
})
