import json from './src/_data/site.json' with { type: 'json' }
const { repo } = json

/**
 * Get the namespaced image name given a filename. All images are prefixed with
 * the repository name because of odd behavior in cloudinary.
 *
 * @param {string} name The filename
 * @returns {string} The prefixed filename
 */
export function imageName (name) {
    return repo + '.' + name
}

/**
 * Get the path for a template image, not client image.
 *
 * @param {string} name The name of the file, without extension.
 * @returns {string} The path for system files.
 */
imageName.system = function (name) {
    return (repo + '.system.' + name)
}
