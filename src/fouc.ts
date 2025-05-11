export function fouc (cb) {
    if (document.readyState !== 'loading') {
        // start things
        cb()
    } else {
        // still loading
        // wait for event
        document.addEventListener('DOMContentLoaded', cb)
    }
}
