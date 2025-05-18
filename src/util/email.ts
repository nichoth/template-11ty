import {
    signal,
    computed,
    startBatch,
    endBatch,
    effect
} from 'alien-signals'

export function isValid (email:string):boolean {
    const parts = email.split('.')

    return (email.split('@').length === 2 &&
        parts.length > 1 &&
        parts.reduce((ok, part) => {
            // no consecutive dots, no start or end with dot
            return !!(ok && part)
        }, true)
    )
}

/**
 * Handle events, show valid state in GUI.
 */
export function events (email:HTMLInputElement, label:HTMLLabelElement) {
    const emailHasValue = signal(false)
    const emailOk = signal(false)
    const hasEmailFocused = signal(false)
    const hasEmailBlurred = signal(false)

    const shouldShowErr = computed<boolean>(() => {
        return (
            hasEmailFocused() &&
            hasEmailBlurred() &&
            !emailOk()
        )
    })

    effect(() => {
        if (shouldShowErr()) {
            let msg
            if (!(emailHasValue())) {
                msg = 'Email is required.'
                email?.classList.add('error')
                email?.setAttribute('aria-invalid', 'true')
            } else {
                email?.classList.add('error')
                label?.classList.add('error')
                email?.setAttribute('aria-invalid', 'true')
                msg = 'Please use a valid email address.'
            }

            const el = label?.querySelector('.error')
            if (el) {
                el.innerHTML = msg
            } else {
                label?.insertAdjacentHTML(
                    'beforeend',
                    `<span class="error">${msg}</span>`
                )
            }
        } else {
            email?.classList.remove('error')
            label?.classList.remove('error')
            label?.removeChild(label.lastChild!)
        }
    })

    email.addEventListener('focus', () => {
        if (!hasEmailFocused()) hasEmailFocused(true)
    })

    email.addEventListener('blur', () => {
        if (!hasEmailBlurred()) hasEmailBlurred(true)
    })

    email.addEventListener('input', (ev) => {
        const input = ev.currentTarget as HTMLInputElement
        const email = input?.value.trim()
        if (!email) {
            startBatch()
            emailHasValue(false)
            emailOk(false)
            endBatch()
        }

        const valid = isValid(email)

        if (valid !== emailOk()) {
            startBatch()
            emailHasValue(!!email)
            emailOk(valid)
            endBatch()
        }

        // set signal state
        if (!emailHasValue()) emailHasValue(true)
    })

    return emailOk
}
