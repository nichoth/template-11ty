import { esm, umd } from '@substrate-system/esm'
import { fouc } from './fouc.js'
import Debug from '@substrate-system/debug'
const debug = Debug()

debug('hello typescript')

// Define interfaces for global GSAP variables when using IIFE scripts
declare global {
    interface Window {
        gsap?:any;
        ScrollTrigger?:any;
        SplitText?:any;
    }
}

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

let gsap
let SplitText

// start dynamic import of gsap before waiting for 'DOMContentLoaded'
loadGsap().then(obj => {
    debug('got the object...', obj)
    if (obj) {
        const { ScrollTrigger, SplitText: _splitText, gsap: _gsap } = obj
        gsap = _gsap
        SplitText = _splitText
        gsap.registerPlugin(SplitText, ScrollTrigger)
        init()
    } else {
        throw new Error("Couldn't load GSAP")
    }
})

/**
 * Toggle actions
 *   - https://codepen.io/GreenSock/pen/LYVKWGo
 */

function init () {
    fouc(async () => {
        debug('screen width', screen.width)
        document.body.style.opacity = '1'  // prevent FOUC

        // animation
        if (!gsap) return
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
                markers: DEV,  // set DEV in esbuild config
                toggleActions: 'play pause pause pause',
                onLeave: () => {
                    g.scrollTrigger?.disable(false)
                }
            }
        })
    })
}

/**
 * Only animate if it is allowed in media queries and they are on desktop.
 */
export async function loadGsap ({ test }:{
    test?:boolean
} = {}):Promise<undefined|{ gsap:GSAP, ScrollTrigger, SplitText }> {
    if (!test) {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)')
        if (query.matches) {
            debug('reduced motion', query)
            return
        }

        if (screen.width < 680) {
            debug('small screen')
            return
        }

        if (!document.body.classList.contains('index')) {
            // only on the home route
            return
        }
    }

    if (esm()) {
        // Modern browsers: use dynamic imports
        debug('supports JS modules')

        try {
            // this depends on the `importmap` in layout.njk

            // @ts-expect-error ???
            const { gsap } = (await import('gsap')).default
            // @ts-expect-error ???
            const { ScrollTrigger } = (await import('gsap/ScrollTrigger')).default
            // @ts-expect-error ???
            const { SplitText } = (await import('gsap/SplitText')).default
            return { gsap, ScrollTrigger, SplitText }
        } catch (error) {
            debug('Error with dynamic imports:', error)
            console.error(error)
        }
    } else {
        // Fallback for browsers without dynamic import support
        try {
            debug('...Using script tag fallback...')

            const minifier = (process.env.ELEVENTY_ENV !== 'development' ?
                '' :
                '.min')

            await umd(
                `/gsap${minifier}.js`,
                `/ScrollTrigger${minifier}.js`,
                `/SplitText${minifier}.js`
            )

            // Access the global variables exposed by IIFE scripts
            if (window.gsap && window.ScrollTrigger && window.SplitText) {
                return {
                    gsap: window.gsap,
                    ScrollTrigger: window.ScrollTrigger,
                    SplitText: window.SplitText
                }
            } else {
                debug('GSAP globals not found after loading scripts')
            }
        } catch (error) {
            debug('Error loading GSAP scripts:', error)
        }
    }
}
