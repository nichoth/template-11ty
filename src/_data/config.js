export const config = {
    image: {
        // on small screens, images are 100vw
        // on large screens, images are 50vw
        sizes: '(max-width:600px) 100vw, 50vw',
    },
}

export const env = {
    // DEV: process.env.ELEVENTY_ENV === 'development'
}
