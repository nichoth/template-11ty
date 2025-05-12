import { fouc } from './fouc'
import { signal, effect } from 'alien-signals'
import { SubstrateButton } from '@substrate-system/button'
import ky, { type HTTPError } from 'ky'
import Debug from '@substrate-system/debug'
const debug = Debug(DEV)

SubstrateButton.define()

fouc(() => {
    document.body.style.opacity = '1'
    debug('hello contact page')

    // for the "send" button
    const isResolving = signal(false)
    const form = document.querySelector('form')

    effect(() => {
        // track the resolving state of the button
        const btn = form?.querySelector('substrate-button')
        const resolving = isResolving()

        if (!btn) return
        if (resolving) {
            btn.spinning = true
        } else {
            btn.spinning = false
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
        } catch (_err) {
            const err = _err as HTTPError
            form.innerHTML = `<div class="form-error">
                Error: ${await err.response.text()}
            </div>`
            debug('fail')
        } finally {
            isResolving(false)
        }
    })
})

