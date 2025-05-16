import 'dotenv/config'
import ky, { type HTTPError } from 'ky'
import { Resend } from 'resend'
// import FormData from 'form-data'
// import Mailgun from 'mailgun.js'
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
            form_name:string,
            data:{ 'form-name' }
        }
    }
    let email:string
    let formName:string
    try {
        json = await req.json();
        ({ email } = json.payload)
        if (!email) return new Response('Missin email', { status: 422 })
        formName = json.payload.data['form-name']
        if (!formName) return new Response('Missing form name', { status: 422 })
    } catch (_err) {
        const err = _err as Error
        console.log('bad json', err)
        return new Response(err.message, { status: 422 })
    }

    if (formName === 'newsletter') {
        // add email to buttondown
        try {
            await ky.post('https://api.buttondown.email/v1/subscribers', {
                headers: Object.assign({
                    Authorization: `Token ${EMAIL_TOKEN}`,
                    'X-API-Version': '2025-01-02',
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

    /**
     * Contact form
     */
    if (formName === 'contact') {
        console.log('**contact form**', JSON.stringify(json.payload, null, 2))
        const { message } = json.payload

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
                message: message!,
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

    /**
     * Subscription form
     */
    if (formName === 'newsletter') {
        // try {
        //     const form = new FormData()
        //     form.append('address', 'alice@example.com')
        //     form.append('name', 'Alice')
        //     form.append('vars[age]', '27')
        //     form.append('subscribed', 'true')
        //     form.append('upsert', 'true')
        //     await sendMgMsg()
        //     return new Response(null, { status: 204, headers: HEADERS })
        // } catch (err) {
        //     return new Response(err, { status: 500, headers: HEADERS })
        // }

        try {
            const res = await ky.post('https://api.buttondown.email/v1/subscribers', {
                headers: {
                    Authorization: `Token ${EMAIL_TOKEN}`,
                    'X-API-Version': '2025-01-02',
                    'Content-Type': 'application/json',
                },
                json: { email }
            })

            console.log('**res from buttondown**', res.status)
            return new Response(null, { status: 200 })
        } catch (_err) {
            const err = _err as HTTPError
            const text = await err.response.text()
            console.log('**error with buttondown**', text)
            return new Response(text, { status: err.response.status })
        }
    }
}

// async function sendMgMsg () {
//     const mailgun = new Mailgun(FormData)
//     const mg = mailgun.client({
//         username: 'api',
//         key: process.env.MAILGUN_KEY!
//     })

//     const data = await mg.messages.create('sandbox69efd56f988f440f968fd8bf35daa474.mailgun.org', {
//         from: 'Mailgun Sandbox <postmaster@sandbox69efd56f988f440f968fd8bf35daa474.mailgun.org>',
//         to: ['Nick Thomas <nichoth@nichoth.com>'],
//         subject: 'Hello Nick Thomas',
//         text: 'Congratulations Nick Thomas, you just sent an email with' +
//             ' Mailgun! You are truly awesome!',
//     })

//     return data
// }
