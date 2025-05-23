import { test } from '@substrate-system/tapzero'
import { loadGsap } from '../src/index.js'

test('Dynamic import of GSAP', async t => {
    const obj = await loadGsap({ test: true })
    t.ok(obj?.gsap, 'should return the modules')
})
