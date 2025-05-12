import ky from 'ky'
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
    const HEADERS = IS_DEV ? DEV_HEADERS : undefined

    if (req.method === 'OPTIONS' && IS_DEV) {
        return new Response(null, {
            status: 200,
            headers: DEV_HEADERS
        })
    }

    let json:{ payload: { email:string, form_name:string } }
    let email:string
    let formName:string
    try {
        json = await req.json();
        ({ email } = json.payload)
        if (!email) throw new Error('missing email')
        formName = json.payload.form_name
    } catch (_err) {
        const err = _err as Error
        console.log('bad json', err)
        return new Response(err.message, { status: 422 })
    }

    console.log(`Recieved a submission: ${email}`)

    if (formName === 'newsletter') {
        // add email to buttondown
        try {
            await ky.post('https://api.buttondown.email/v1/subscribers', {
                headers: Object.assign({
                    Authorization: `Token ${EMAIL_TOKEN}`,
                    'Content-Type': 'application/json',
                }),
                json: { email_address: email }
            })

            return new Response(null, {
                status: 200,
                headers: HEADERS
            })
        } catch (_err) {
            const err = _err as Error
            console.log('**unhandled error**', err)
            return new Response(err.message, {
                status: 500,
                headers: HEADERS
            })
        }
    }

    if (formName === 'contact') {
        // notify the client via Resend
    }
}
