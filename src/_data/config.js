import client from './client.js'

export default {
    contact_title: `Contact ${client.name}`,
    image: {
        // on small screens, images are 100vw
        // on large screens, images are 50vw
        sizes: '(max-width:600px) 100vw, 50vw',
    },
}
