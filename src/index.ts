import { Cloudinary } from '@cloudinary/url-gen'
import { scale } from '@cloudinary/url-gen/actions/resize'
import Debug from '@substrate-system/debug'
const debug = Debug()

// @ts-expect-error dev
window.cld = new Cloudinary({
    cloud: { cloudName: 'dvbjyg3cm' },
    url: {
        secure: true  // force https, set to false to force http
    }
})

// @ts-expect-error dev
window.scale = scale

debug('hello typescript')
