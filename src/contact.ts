import { fouc } from './fouc'
import { signal, effect, computed, startBatch, endBatch } from 'alien-signals'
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
    const allValues = signal(false)  // is the form full?
    const hasEmailFocused = signal(false)
    const hasEmailBlurred = signal(false)
    const emailOk = signal(false)
    const emailHasValue = signal(false)
    const formIsOk = computed<boolean>(() => {
        return (allValues() && emailOk())
    })
    const showEmailErr = computed<boolean>(() => {
        return (
            hasEmailFocused() &&
            hasEmailBlurred() &&
            !emailOk()
        )
    })

    const email = document.getElementById('email') as HTMLInputElement
    const emailLabel = document.querySelector('label[for="email"]')
    effect(() => {
        if (showEmailErr()) {
            let msg
            if (!(emailHasValue())) {
                msg = 'Email is required.'
            } else {
                email?.classList.add('error')
                emailLabel?.classList.add('error')
                email?.setAttribute('aria-invalid', 'true')
                msg = 'Please use a valid email address.'
            }
            const el = emailLabel?.querySelector('.error')
            if (el) {
                el.innerHTML = msg
            } else {
                emailLabel?.insertAdjacentHTML(
                    'beforeend',
                    `<span class="error">${msg}</span>`
                )
            }
        } else {
            email?.classList.remove('error')
            emailLabel?.classList.remove('error')
            emailLabel?.removeChild(emailLabel.lastChild!)
        }
    })

    const form = document.querySelector('form')

    // disable/enable the submit button
    effect(() => {
        const isValid = formIsOk()

        const btn = form?.querySelector('substrate-button')
        if (!btn) return
        btn.disabled = !isValid
    })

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

    // listen for changes, check validity
    form?.addEventListener('input', () => {
        const els = form.elements
        const email = els['email'].value.trim()
        const comment = els['comment'].value.trim()
        const name = els['given-name'].value.trim()
        if ((email && comment && name)) {
            allValues(true)
        } else {
            allValues(false)
        }
    })

    // @ts-expect-error dev
    window.allValues = allValues

    email?.addEventListener('focus', () => {
        if (!hasEmailFocused()) hasEmailFocused(true)
    })

    email?.addEventListener('blur', () => {
        if (!hasEmailBlurred()) hasEmailBlurred(true)
    })

    // check email validity
    email?.addEventListener('input', (ev) => {
        const input = ev.currentTarget as HTMLInputElement
        const email = input?.value
        if (!email) {
            startBatch()
            emailHasValue(false)
            emailOk(false)
            endBatch()
        }
        const parts = email.split('.')

        const isValid = (
            email.split('@').length === 2 &&
            parts.length > 1 &&
            parts.reduce((ok, part) => {  // no consecutive dots
                return !!(ok && part)
            }, true) &&
            parts.filter(Boolean).length > 1  // starts and ends with text
        )

        if (isValid !== emailOk()) {
            startBatch()
            emailHasValue(!!email)
            emailOk(isValid)
            endBatch()
        }

        emailHasValue(!!email)
    })

    // submit the form
    form?.addEventListener('submit', async ev => {
        ev.preventDefault()
        const data = new FormData(form)
        data.append('form-name', 'contact')
        isResolving(true)

        try {
            await ky.post('/', { body: data })

            form.innerHTML = `<p class="form-success">
                Thanks for contacting us!
                We will get back to you as soon as possible.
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

