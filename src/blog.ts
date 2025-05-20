import ky, { type HTTPError } from 'ky'
import { fouc } from './fouc.js'
import { SubstrateButton } from '@substrate-system/button'
import { signal, effect } from 'alien-signals'
import { events } from './util/email.js'
import Debug from '@substrate-system/debug'
const debug = Debug(DEV)

SubstrateButton.define()

fouc(() => {
    document.body.style.opacity = '1'
    debug('hello blog page')

    const isResolving = signal(false)

    const form = document.querySelector('form')
    const btn = form?.querySelector('substrate-button')

    effect(() => {
        const resolving = isResolving()

        if (resolving) {
            btn!.spinning = true
        } else {
            btn!.spinning = false
        }
    })

    const email = document.getElementById('email') as HTMLInputElement
    const emailLabel = document.querySelector('label[for="email"]') as HTMLLabelElement
    const nameEl = document.getElementById('name') as HTMLInputElement

    const emailOk = events(email, emailLabel)

    effect(() => {
        debug('effect', emailOk())
        if (!emailOk()) {
            btn!.disabled = true
        } else {
            if (nameEl.value) {
                btn!.disabled = false
            }
        }
    })

    // name is required
    nameEl.addEventListener('input', (ev) => {
        const target = ev.currentTarget as HTMLInputElement
        debug('input here', target.value)
        if (!target.value) {
            btn!.disabled = true
        } else {
            if (emailOk()) {
                btn!.disabled = false
            }
        }
    })

    form?.addEventListener('submit', async ev => {
        ev.preventDefault()
        const data = new FormData(form)
        data.append('form-name', 'newsletter')
        isResolving(true)

        try {
            await ky.post('/', { body: data })

            form.innerHTML = `<p class="form-success">
                Thanks for subscribing!
                Check your inbox for a confirmation e-mail.
            </p>`

            form.classList.add('success')
            debug('success submitting the form')
        } catch (_err) {
            const err = _err as HTTPError
            form.innerHTML = `<div class="form-error">
                Error: ${await err.response.text()}
            </div>`
            debug('subscription fail', err)
        } finally {
            isResolving(false)
        }
    })
})
