import { test } from '@substrate-system/tapzero'

test('UMD version of modules', async t => {
    // these are defined in ./index.html
    t.ok(gsap, 'gsap should exist')
    t.ok(SplitText, 'SplitText should exist')
    t.ok(ScrollTrigger, 'ScrollTrigger should exist')
})
