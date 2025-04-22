import json from './src/_data/site.json'
const { repo } = json

/**
 * Get the image name given a filename. All images are prefixed with the
 * repository name because of odd behavior in cloudinary.
 *
 * @param name The filename
 */
export function imageName (name:string):string {
    return repo + '.' + name
}
