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
 * Load a script via script tag
 */
function scriptTag (src:string):Promise<void> {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = src
        script.onload = () => resolve()
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`))
        document.head.appendChild(script)
    })
}

/**
 * Check if dynamic imports are supported
 */
function supportsImport ():boolean {
    try {
        // eslint-disable-next-line
        new Function('return import("")')
        return true
    } catch (err) {
        debug('Dynamic imports not supported', err)
        return false
    }
}

/**
 * Scroll trigger
 * https://gsap.com/docs/v3/Plugins/ScrollTrigger/
 *
 * https://youtu.be/X7IBa7vZjmo
 */

// start dynamic import of gsap before waiting for 'DOMContentLoaded'
const obj = await loadGsap()
let gsap
let SplitText
if (obj) {
    const { ScrollTrigger, SplitText: _splitText, gsap: _gsap } = obj
    gsap = _gsap
    SplitText = _splitText
    gsap.registerPlugin(SplitText, ScrollTrigger)
}

/**
 * Toggle actions
 *   - https://codepen.io/GreenSock/pen/LYVKWGo
 */

document.addEventListener('DOMContentLoaded', async () => {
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

/**
 * Only animate if it is allowed in media queries and they are on desktop.
 */
async function loadGsap ():Promise<undefined|{ gsap:GSAP, ScrollTrigger, SplitText }> {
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

    if (supportsImport()) {
        // Modern browsers: use dynamic imports
        try {
            const { ScrollTrigger } = await import('gsap/ScrollTrigger')
            const { SplitText } = await import('gsap/SplitText')
            const { gsap } = await import('gsap')
            return { gsap, ScrollTrigger, SplitText }
        } catch (error) {
            debug('Error with dynamic imports:', error)
        }
    } else {
        // Fallback for browsers without dynamic import support
        try {
            debug('Using script tag fallback')

            await Promise.all([
                scriptTag('/gsap.min.js'),
                scriptTag('/gsap.scrolltrigger.min.js'),
                scriptTag('/gsap.splittext.min.js')
            ])

            // Small delay to ensure scripts are initialized
            await new Promise(resolve => setTimeout(resolve, 50))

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
