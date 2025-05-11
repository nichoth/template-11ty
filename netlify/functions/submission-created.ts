import 'dotenv/config'
import { DEV_HEADERS } from './util.js'

/**
 * This runs any time the form with `netlify` attribute is submitted.
 *   - handle newsletter subscriptions
 */
export default async function (req:Request) {
    const { EMAIL_TOKEN, NODE_ENV } = process.env
    console.log('**node env**', NODE_ENV)

    const IS_DEV = NODE_ENV === 'development'

    if (req.method === 'OPTIONS' && IS_DEV) {
        return new Response(null, {
            status: 200,
            headers: DEV_HEADERS
        })
    }

    let json:{ email:string }
    let email:string
    try {
        json = await req.json();
        ({ email } = json)
        if (!email) throw new Error('missing email')
    } catch (_err) {
        const err = _err as Error
        return new Response(err.message, { status: 422 })
    }

    console.log(`Recieved a submission: ${email}`)

    // add email to buttondown
    try {
        await fetch('https://api.buttondown.email/v1/subscribers', {
            method: 'POST',
            headers: Object.assign({
                Authorization: `Token ${EMAIL_TOKEN}`,
                'Content-Type': 'application/json',
            }),
            body: JSON.stringify({ email })
        })

        return new Response(null, {
            status: 200,
            headers: IS_DEV ? DEV_HEADERS : undefined
        })
    } catch (_err) {
        const err = _err as Error
        console.log('**unhandled error**', err)
        return new Response(err.message, { status: 500 })
    }
}
