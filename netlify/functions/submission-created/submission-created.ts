import 'dotenv/config'
import ky from 'ky'
import { Resend } from 'resend'
import Client from '../../../src/_data/client.js'
import { CLIENT, DEV_HEADERS } from '../../util.js'
import { ContactTemplate } from '../../email-templates/contact.js'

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

    let json:{
        payload: {
            name?:string,
            message?:string,
            email:string,
            form_name:string
        }
    }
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
        // notify the client via Resend email
        console.log('**contact form**', JSON.stringify(json.payload, null, 2))

        const DOMAIN = NODE_ENV === 'development' ? 'localhost:8888' : CLIENT.domain
        // let BASE_URL = 'https://template-11ty.netlify.app'
        // if (NODE_ENV === 'development') {
        //     BASE_URL = 'http://localhost:8888'
        // } else if (NODE_ENV === 'staging') {
        //     BASE_URL = 'https://staging--template-11ty.netlify.app'
        // }

        const resend = new Resend(process.env.RESEND_KEY)
        const { error } = await resend.emails.send({
            from: `notifications@${DOMAIN}`,
            to: [Client.email],
            subject: 'Incoming email',
            html: ContactTemplate({
                email,
                name: formName,
                domain: DOMAIN
            })
        })

        if (error) {
            console.log('**error**', error)
            return new Response(error.message, {
                status: 500,
                headers: HEADERS
            })
        } else {
            return new Response(null, {
                status: 200,
                headers: HEADERS
            })
        }
    }
}
