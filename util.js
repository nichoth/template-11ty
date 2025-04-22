import json from './src/_data/site.json' with { type: 'json' }
const { repo } = json

/**
 * Get the image name given a filename. All images are prefixed with the
 * repository name because of odd behavior in cloudinary.
 *
 * @param {string} name The filename
 * @returns {string} The prefixed filename
 */
export function imageName (name) {
    return repo + '.' + name
}
