// @ts-check
import 'dotenv/config'
import esbuild from 'esbuild'
import lightningCSS from '@11tyrocks/eleventy-plugin-lightningcss'
import htmlmin from 'html-minifier-terser'
import path from 'node:path'
import pluginSitemap from '@nichoth/eleventy-plugin-sitemap'
import { readFile } from 'node:fs/promises'
import { DateTime } from 'luxon'
import { fill } from '@cloudinary/url-gen/actions/resize'
// import { FocusOn } from '@cloudinary/url-gen/qualifiers/focusOn'
// import { focusOn } from '@cloudinary/url-gen/qualifiers/gravity'
import client from './src/_data/client.js'
import { Cloudinary } from '@cloudinary/url-gen'
import { CloudinarySrcset } from '@substrate-system/image/cloudinary/srcset'
import { fileURLToPath } from 'node:url'
import { fileTypeFromBuffer } from 'file-type'
import sharp from 'sharp'
import { imageName } from './util.js'
import { config as siteConfig } from './src/_data/config.js'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const cld = new Cloudinary({
    cloud: { cloudName: 'dvbjyg3cm' },
    url: {
        secure: true  // force https, set to false to force http
    }
})

/**
 * __lightningCSS__
 * See {@link https://github.com/5t3ph/eleventy-plugin-lightningcss | Lightning CSS plugin docs}
 *
 * enables the following LightningCSS flags by default:
 *   - bundling - enables including other files via the `@import` syntax
 *   - nesting
 *   - minify
 *   - custom media queries
*/

console.log('** process env **', process.env.ELEVENTY_ENV)

/** @param {import("@11ty/eleventy").UserConfig} config */
export default async function (config) {
    config.addTemplateFormats(['ts', 'md', 'njk', 'html'])

    config.addFilter('postDate', (dateObj) => {
        return DateTime.fromJSDate(dateObj).toLocaleString(DateTime.DATE_MED)
    })

    config.addShortcode('year', () => `${new Date().getFullYear()}`)

    config.addShortcode('cloudinary_system_blurUp', async (
        /** @type {string} */filePath,
        /** @type {'lazy'|''} */loading = '',
        /** @type {string} */alt = '',
    ) => {
        const img = await createImgTag(filePath, loading || 'lazy', alt)
        return `<div class="image">${img}</div>`

        // const id = getFileFromPath(filePath)
        // const image = cld.image(imageName.system(id))
        // const { defaultSrcset } = CloudinarySrcset(cld)
        // const srcset = defaultSrcset(imageName.system(id))
        // const localFile = await readFile(path.join(__dirname, 'src', filePath))
        // const bigImage = sharp(localFile)
        // const metadata = await bigImage.metadata()

        // // create base64 placeholder image
        // const type = await fileTypeFromBuffer(localFile)
        // if (!type) throw new Error('not file type')
        // const { mime } = type
        // const buf = await bigImage.resize(8).toBuffer()
        // const dataUri = 'data:' + mime + ';base64,' + buf.toString('base64')

        // return `<img
        //     alt="${alt}"
        //     style="background-image: url('${dataUri}');"
        //     class="blurry"
        //     srcset="${srcset}"
        //     width=${metadata.width}
        //     height=${metadata.height}
        //     loading="${loading || 'lazy'}"
        //     src="${image.toURL()}"
        //     onload="this.className = 'sharp'"
        //     sizes="${siteConfig.image.sizes}"
        // />`
    })

    config.addShortcode('cloudinary_blurUp', async (
        /** @type {string} */filePath,
        /** @type {'lazy'|''} */loading = '',
        /** @type {string} */alt = '',
    ) => {
        const img = await createImgTag(filePath, loading || 'lazy', alt)
        return `<div class="image">${img}</div>`

        // const id = getFileFromPath(filePath)
        // const image = cld.image(imageName(id))
        // const { defaultSrcset } = CloudinarySrcset(cld)
        // const srcset = defaultSrcset(imageName(id))
        // const localFile = await readFile(path.join(__dirname, 'src', filePath))
        // const bigImage = sharp(localFile)
        // const metadata = await bigImage.metadata()
        // if (!metadata.width) throw new Error('not width')
        // if (!metadata.height) throw new Error('not height')

        // // create base64 placeholder image
        // const type = await fileTypeFromBuffer(localFile)
        // if (!type) throw new Error('not file type')
        // const { mime } = type
        // const buf = await bigImage.resize(8).toBuffer()
        // const dataUri = 'data:' + mime + ';base64,' + buf.toString('base64')

        // return `<div class="image"><img
        //     alt="${alt}"
        //     style="background-image: url('${dataUri}');"
        //     class="blurry"
        //     srcset="${srcset}"
        //     width=${metadata.width}
        //     height=${metadata.height}
        //     loading="${loading || 'lazy'}"
        //     src="${image.toURL()}"
        //     onload="this.className = 'sharp'"
        //     sizes="${siteConfig.image.sizes}"
        // /></div>`
    })

    /**
     * Create an `img` tag with good `src` and `srcset` attributes.
     *
     * In the posts, data.picture is like `/src/assets/images/iguana.jpg`.
     * In cloudinary, public ID is like `repo-name.iguana`
     */
    config.addShortcode('cloudinary', async (
        /** @type {string} */filePath,
        /** @type {string} */loading = '',
        /** @type {string} */alt = ''
    ) => {
        const id = getFileFromPath(filePath)
        const image = cld.image(imageName(id))
        const { defaultSrcset } = CloudinarySrcset(cld)
        const srcset = defaultSrcset(imageName(id))
        const localFile = await readFile(path.join(__dirname, 'src', filePath))
        const metadata = await sharp(localFile).metadata()

        // __sizes__
        // @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#sizes
        //
        // 1. A media condition -- (max-width:600px)
        // 2. The width of the slot the image will fill when the media condition
        //    is true (100vw)
        // 3. last is the default size -- 50vw
        //
        // here,
        // `sizes` is -- '(max-width:600px) 100vw, 50vw', which means
        // if the screen is less than 600px, then the image will be 100vw wide,
        // else 50vw

        return `<div class="image">
            <img
                alt="${alt}"
                srcset="${srcset}"
                width=${metadata.width}
                height=${metadata.height}
                loading="${loading || 'lazy'}"
                src=${image.toURL()}
                sizes="${siteConfig.image.sizes}"
            />
        </div>`
    })

    /**
     * Create img tags for system files, not client files.
     */
    config.addShortcode('cloudinary_system', (
        /** @type {string} */filePath,
        /** @type {number} */width = 0,
        /** @type {string} */alt = ''
    ) => {
        const id = getFileFromPath(filePath)
        const { defaultSrcset } = CloudinarySrcset(cld)
        const image = cld.image(imageName.system(id))
        const srcset = defaultSrcset(imageName.system(id))

        return `<img
            alt="${alt}"
            srcset="${srcset}"
            ${width ? `width=${width}` : ''}
            src=${image.toURL()}
            sizes="${siteConfig.image.sizes}"
        />`
    })

    /**
     * Return the the URL for the og:image meta tag.
     */
    config.addShortcode('og_image', (
        /** @type {string} */filepath
    ) => {
        const id = getFileFromPath(filepath)
        const url = (cld.image(imageName(id))
            .resize(fill()
                .width(1200)
                .height(630))
            .toURL())

        return url
    })

    /**
     * Get the filename, without extension, given a file path.
     */
    config.addShortcode('filename', (
        /** @type {string} */ filepath,
    ) => {
        const name = getFileFromPath(filepath)
        return name
    })

    /**
     * Create the `srcset` attribute.
     * @returns {string} The srcset attribute
     */
    config.addShortcode('srcset', (
        /** @type {string} */ filePath,
    ) => {
        const id = filePath.split('/').pop()?.split('.')?.shift()

        if (!id) throw new Error('Bad filename')

        const { defaultSrcset } = CloudinarySrcset(cld)
        const srcset = defaultSrcset(imageName(id))
        return srcset
    })

    config.addExtension('ts', {
        outputFileExtension: 'js',
        compile: jsCompiler
    })

    config.setInputDirectory('src')
    config.setOutputDirectory('public')

    config.addPreprocessor('images', 'jpg,png,jpeg,gif', (data, content) => {
        console.log('**pre processing**', data)
        console.log('**pre processing**', content)
    })

    config.addPlugin(pluginSitemap, {
        sitemap: {
            hostname: client.domain,
        }
    })
    config.addPlugin(lightningCSS)

    if (process.env.ELEVENTY_ENV !== 'development') {
        config.addTransform('html-minify', (content, path) => {
            if (!path || !path.endsWith('.html')) return content

            return htmlmin.minify(content, {
                collapseBooleanAttributes: true,
                collapseWhitespace: true,
                decodeEntities: true,
                includeAutoGeneratedTags: false,
                removeComments: true,
            })
        })
    }

    return {
        dir: {
            input: 'src',
            output: 'public',
            includes: '_includes',
            data: '_data',
        },
        htmlTemplateEngine: 'njk',
    }
}

function jsCompiler (_content, _path) {
    // filter
    // if (_path !== './src/scripts/index.js') return
    // const newPath = _path.split('src')

    // put every file in the public path corresponding to the src path
    const pathParts = _path.split('src')
    const tail = pathParts.pop()
    const pathContainingFile = tail.split('/').filter(Boolean)
    pathContainingFile.pop()

    return async () => {
        await esbuild.build({
            target: 'es2022',
            entryPoints: [_path],
            outdir: path.join(__dirname, 'public', ...pathContainingFile),
            sourcemap: true,
            format: 'esm',
            bundle: true,
            minify: !(process.env.ELEVENTY_ENV === 'development')
        })
    }
}

/**
 * Take a path, return the filename without extension.
 * This assumes files are named like `name.ext`.
 *
 * @param {string} filepath The path to parse
 * @returns {string} The filename, without preceeding path.
 */
function getFileFromPath (filepath) {
    const id = filepath.split('/').pop()?.split('.')?.shift()
    if (!id) throw new Error('Invalid filename')
    return id
}

/**
 * Create an image tag that will do the blur-up thing. Take a param `type` that
 * can be called with 'system', which means it will use a different cloudinary
 * URL in the image.
 *
 * @param {string} filePath local file path
 * @param {'lazy'|''} [loading]
 * @param {string} alt Alt text
 * @param {'system'|undefined} type Image type -- 'system', or undefined meand
 * client data.
 * @returns {Promise<string>} An image tag with the "blur-up" technique.
 */
async function createImgTag (
    filePath,
    loading = '',
    alt = '',
    type = undefined
) {
    const id = getFileFromPath(filePath)
    const image = cld.image(type === 'system' ?
        imageName.system(id) :
        imageName(id))
    const { defaultSrcset } = CloudinarySrcset(cld)
    const srcset = type === 'system' ?
        defaultSrcset(imageName.system(id)) :
        defaultSrcset(imageName(id))
    const localFile = await readFile(path.join(__dirname, 'src', filePath))
    const bigImage = sharp(localFile)
    const metadata = await bigImage.metadata()

    // create base64 placeholder image
    const filetype = await fileTypeFromBuffer(localFile)
    if (!filetype) throw new Error('not file type')
    const { mime } = filetype
    const buf = await bigImage.resize(8).toBuffer()
    const dataUri = 'data:' + mime + ';base64,' + buf.toString('base64')

    return `<img
        alt="${alt}"
        style="background-image: url('${dataUri}');"
        class="blurry"
        srcset="${srcset}"
        width=${metadata.width}
        height=${metadata.height}
        loading="${loading || 'lazy'}"
        src="${image.toURL()}"
        onload="this.className = 'sharp'"
        sizes="${siteConfig.image.sizes}"
    />`
}
