import ky, { type HTTPError } from 'ky'
import { fouc } from './fouc.js'
import { signal, effect } from 'alien-signals'
import '@shoelace-style/shoelace/dist/components/button/button.js'
import Debug from '@substrate-system/debug'
const debug = Debug(DEV)

fouc(() => {
    document.body.style.opacity = '1'
    debug('hello blog page')

    const isResolving = signal(false)

    const form = document.querySelector('form')
    const btn = form?.querySelector('sl-button')

    effect(() => {
        const resolving = isResolving()

        if (resolving) {
            btn?.setAttribute('loading', '')
        } else {
            btn?.removeAttribute('loading')
        }
    })

    form?.addEventListener('submit', async ev => {
        ev.preventDefault()
        const data = new FormData(form)
        data.append('form-name', 'newsletter')
        isResolving(true)

        try {
            await ky.post('/', {
                body: data
            })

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
