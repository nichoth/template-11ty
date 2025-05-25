// @ts-check
import 'dotenv/config'
import esbuild from 'esbuild'
// import crypto from 'node:crypto'
import lightningCSS from '@11tyrocks/eleventy-plugin-lightningcss'
import htmlmin from 'html-minifier-terser'
import path from 'node:path'
import markdownIt from 'markdown-it'
import pluginSitemap from '@nichoth/eleventy-plugin-sitemap'
// import { readFile, copyFile } from 'node:fs/promises'
import { readFile } from 'node:fs/promises'
import { DateTime } from 'luxon'
import { Cloudinary } from '@cloudinary/url-gen'
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity'
import { fill, scale } from '@cloudinary/url-gen/actions/resize'
import { fileURLToPath } from 'node:url'
import { fileTypeFromBuffer } from 'file-type'
import sharp from 'sharp'
import client from './src/_data/client.js'
import { imageName } from './util.js'
import siteConfig from './src/_data/config.js'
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

const markdownItConfig = {
    html: true,
    breaks: true,
    linkify: true
}

/**
 * @param {import('@11ty/eleventy/UserConfig').default} config
 */
export default async function (config) {
    // Configure Eleventy to process Nunjucks first, then Markdown
    config.setLibrary('md', markdownIt(markdownItConfig))
    config.setDataDeepMerge(false)
    config.addTemplateFormats(['ts', 'md', 'njk', 'html'])
    config.addGlobalData('abc', 123)

    config.addFilter('indexFilter', (collection) => {
        return collection.filter(item => !item.data.tags.includes('index'))
    })

    config.addFilter('postDate', (dateObj) => {
        return DateTime.fromJSDate(dateObj).toLocaleString(DateTime.DATE_MED)
    })

    config.addFilter('stringify', (data) => {
        return JSON.stringify(data, null, 4)
    })

    config.addShortcode('year', () => `${new Date().getFullYear()}`)

    config.addShortcode('preload', (
        /** @type {string} */filepath,
        /** @type {'system'|undefined} */type,
        /** @type {string} */sizes = '100vw',
        /** @type {string|null} */srcset = null,
    ) => {
        const id = getFileFromPath(filepath)

        if (!srcset) {
            srcset = (type === 'system' ?
                defaultSrcset(imageName.system(id)) :
                defaultSrcset(imageName(id)))
        }

        const image = cld.image(type === 'system' ?
            imageName.system(id) :
            imageName(id))

        return `<link rel="preload" as="image" href="${image.toURL()}" imagesrcset="${srcset}" imagesizes="${sizes}" />`

        // <link
        //   rel="preload"
        //   as="image"
        //   href="wolf.jpg"
        //   imagesrcset="wolf_400px.jpg 400w, wolf_800px.jpg 800w, wolf_1600px.jpg 1600w"
        //   imagesizes="50vw"
        // >
    })

    /**
     * @param {string} srcset `srcset` is a string of numbers like 123,456,789
     */
    config.addShortcode('cloudinary_system_blurUp', async (
        /** @type {string} */filePath,
        /** @type {'lazy'|''} */loading = '',
        /** @type {string} */alt = '',
        /** @type {string} */ sizes = '',
        /** @type {string} */ srcset = ''  // a string like '123,456,789'
    ) => {
        const id = getFileFromPath(filePath)
        const filename = imageName.system(id)
        const srcs = srcset ?
            srcset.split(',').map(s => {
                const n = parseInt(s)
                return cld.image(filename)
                    .format('auto')
                    .quality('auto')
                    .resize(scale(n))
                    .toURL() + ` ${n}w`
            }).join(', ') :
            null

        const img = await createImgTag(filePath, loading || 'lazy', alt, sizes,
            srcs, 'system')
        return `<div class="image">${img}</div>`
    })

    config.addShortcode('cloudinary_blurUp', async (
        /** @type {string} */filePath,
        /** @type {'lazy'|''} */loading = '',
        /** @type {string} */alt = '',
        /** @type {string} */ sizes = ''
    ) => {
        const img = await createImgTag(filePath, loading || 'lazy', alt, sizes)
        return `<div class="image">${img}</div>`
    })

    /**
     * Create an `img` tag with good `src` and `srcset` attributes.
     *
     * In the posts, data.picture is like `/src/assets/images/iguana.jpg`.
     * In cloudinary, public ID is like `repo-name.iguana`
     */
    config.addShortcode('cloudinary', async (
        /** @type {string} */filePath,
        /** @type {'lazy'|''} */loading = '',
        /** @type {string} */alt = '',
        /** @type {string} */ sizes = ''
    ) => {
        const img = await createImgTag.withoutBlur(
            filePath,
            loading || 'lazy',
            alt,
            sizes
        )

        return `<div class="image">${img}</div>`
    })

    config.addShortcode('logo', () => {
        const url = cld.image(imageName.system('logo'))
            .quality('auto')
            .format('auto')
            .resize(scale(50))
            .toURL()

        const url2x = cld.image(imageName.system('logo'))
            .quality('auto')
            .format('auto')
            .resize(scale(100))
            .toURL()

        return `<div class="image logo"><img
            alt="${client.name} logo"
            width=50
            height=50
            srcset="${url2x} 2x"
            sizes="50px"
            src="${url}"
        /></div>`
    })

    /**
     * Create img tags for system files, not client files.
     */
    config.addShortcode('cloudinary_system', async (
        /** @type {string} */filePath,
        /** @type {'lazy'|''} */loading = '',
        /** @type {string} */alt = '',
        /** @type {string} */ sizes = ''
    ) => {
        const img = await createImgTag.withoutBlur(
            filePath,
            loading || 'lazy',
            alt,
            sizes,
            null,
            'system'
        )

        return `<div class="image">${img}</div>`
    })

    /**
     * Return the the URL for the og:image meta tag.
     */
    config.addShortcode('og_image', (
        /** @type {string} */filepath
    ) => {
        const id = getFileFromPath(filepath)
        const url = (cld.image(imageName(id))
            .resize(fill().width(1200).height(630).gravity(autoGravity()))
            .toURL())

        return url
    })

    config.addExtension('ts', {
        outputFileExtension: 'js',
        compile: jsCompiler
    })

    config.setInputDirectory('src')
    config.setOutputDirectory('public')

    config.addPlugin(pluginSitemap, {
        sitemap: {
            hostname: client.domain,
        }
    })
    config.addPlugin(lightningCSS)

    if (process.env.ELEVENTY_ENV !== 'development') {
        // minify HTML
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

    // Need to build GSAP ourselves,
    // b/c the pre-built gsap modules throw:
    //   TypeError: Cannot set property window of #<Window> which has only a getter
    await esbuild.build({
        entryPoints: [
            path.join(__dirname, 'node_modules', 'gsap', 'dist', 'gsap.js'),
            path.join(__dirname, 'node_modules', 'gsap', 'dist', 'ScrollTrigger.js'),
            path.join(__dirname, 'node_modules', 'gsap', 'dist', 'SplitText.js'),
        ],
        bundle: true,
        target: 'es2022',
        minify: process.env.ELEVENTY_ENV !== 'development',
        outdir: path.join(__dirname, 'public'),
        format: 'esm'
    })

    return {
        dir: {
            input: 'src',
            output: 'public',
            includes: '_includes',
            data: '_data',
        },
        env: {
            DEV: process.env.ELEVENTY_ENV === 'development'
        },
        markdownTemplateEngine: 'njk',
        htmlTemplateEngine: 'njk',
    }
}

function jsCompiler (_content, _path) {
    if (_path.split('/').length > 3) return  // filter out sub directories

    // put every file in the public path corresponding to the src path
    const pathParts = _path.split('src')
    const tail = pathParts.pop()
    const pathContainingFile = tail.split('/').filter(Boolean)
    const filename = pathContainingFile.pop()

    console.log('**env**', process.env.ELEVENTY_ENV)
    console.log('**path**', _path)

    return async () => {
        // hash-based filename depends on the hash on the input
        // const content = await readFile(_path)
        // const hasher = crypto.createHash('sha256')
        // hasher.update(content)
        // const digest = hasher.digest('base64url')
        // const filenameHashed = `${filename}-${digest}.js`

        const config = {
            entryPoints: [_path],
            target: 'es2022',
            define: {
                DEV: '' + (process.env.ELEVENTY_ENV !== 'production'),
                MODE: ('"' + process.env.ELEVENTY_ENV + '"'),
            },
            // see https://esbuild.github.io/api/#external
            external: ['gsap/ScrollTrigger', 'gsap/SplitText', 'gsap'],
            outfile: path.join(__dirname, 'public', ...pathContainingFile,
                filename.split('.').shift() + '.js'),
            sourcemap: true,
            bundle: true,
            format: /** @type {'esm'} */ ('esm'),
            minify: !(process.env.ELEVENTY_ENV === 'development')
        }

        // build, no hashing of file names
        await esbuild.build(config)

        // // build, manually hash filename
        // await esbuild.build({
        //     entryPoints: [_path],
        //     target: 'es2022',
        //     define: {
        //         DEV: '' + (process.env.ELEVENTY_ENV !== 'production'),
        //         MODE: ('"' + process.env.ELEVENTY_ENV + '"'),
        //     },
        //     outfile: path.join(__dirname, 'public', ...pathContainingFile,
        //         filenameHashed),
        //     // outdir: path.join(__dirname, 'public', ...pathContainingFile),
        //     sourcemap: true,
        //     format: 'esm',
        //     minify: !(process.env.ELEVENTY_ENV === 'development')
        // })

        // // build, automatically hash & split files
        // await esbuild.build({
        //     target: 'es2022',
        //     entryNames: '[dir]/[name].[hash]',
        //     define: {
        //         DEBUG: '' + process.env.DEBUG,
        //         DEV: '' + (process.env.ELEVENTY_ENV !== 'production'),
        //         MODE: ('"' + process.env.ELEVENTY_ENV + '"'),
        //     },
        //     entryPoints: [_path],
        //     outdir: path.join(__dirname, 'public', ...pathContainingFile),
        //     treeShaking: true,
        //     splitting: true,
        //     sourcemap: true,
        //     format: 'esm',
        //     bundle: true,
        //     minify: !(process.env.ELEVENTY_ENV === 'development')
        // })

        // const gsapPath = path.join(__dirname, 'node_modules', 'gsap', 'dist')
        // copy GSAP
        // const gsapPath = path.join(__dirname, 'node_modules', 'gsap', 'dist')
        // await copyFile(
        //     path.resolve(gsapPath, 'gsap.min.js'),
        //     path.resolve(__dirname, 'public', 'gsap.min.js')
        // )
        // await copyFile(
        //     path.resolve(gsapPath, 'gsap.min.js.map'),
        //     path.resolve(__dirname, 'public', 'gsap.min.js.map')
        // )
        // await copyFile(
        //     path.resolve(gsapPath, 'ScrollTrigger.min.js'),
        //     path.resolve(__dirname, 'public', 'gsap.scrolltrigger.min.js')
        // )
        // await copyFile(
        //     path.resolve(gsapPath, 'SplitText.min.js'),
        //     path.resolve(__dirname, 'public', 'gsap.splittext.min.js')
        // )
        // await copyFile(
        //     path.resolve(gsapPath, 'gsap.js'),
        //     path.resolve(__dirname, 'public', 'gsap.js')
        // )
        // await copyFile(
        //     path.resolve(gsapPath, 'ScrollTrigger.js'),
        //     path.resolve(__dirname, 'public', 'gsap.scrolltrigger.js')
        // )
        // await copyFile(
        //     path.resolve(gsapPath, 'SplitText.js'),
        //     path.resolve(__dirname, 'public', 'gsap.splittext.js')
        // )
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
 * @param {string} sizes The `sizes` attribute
 * @param {string|null} srcset A `srcst` attribute
 * @param {'system'|undefined} type Image type -- 'system', or undefined meand
 * client data.
 * @returns {Promise<string>} An image tag with the "blur-up" technique.
 */
async function createImgTag (
    filePath,
    loading = '',
    alt = '',
    sizes = '',
    srcset = null,
    type = undefined
) {
    if (!alt) throw new Error('Should use `alt` text')

    const id = getFileFromPath(filePath)
    const image = cld.image(type === 'system' ?
        imageName.system(id) :
        imageName(id))
    if (!srcset) {
        srcset = type === 'system' ?
            defaultSrcset(imageName.system(id)) :
            defaultSrcset(imageName(id))
    }
    const localFile = await readFile(path.join(__dirname, 'src', filePath))
    const bigImage = sharp(localFile)
    const metadata = await bigImage.metadata()

    // create base64 placeholder image
    const filetype = await fileTypeFromBuffer(localFile)
    if (!filetype) throw new Error('not file type')
    const { mime } = filetype
    const buf = await bigImage.resize(16).toBuffer()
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
        onload="this.className = 'sharp loaded'; setTimeout(() => this.classList.remove('loaded'), 1)"
        sizes="${sizes || siteConfig.image.sizes}"
    />`
}

/**
 * Create an image tag, no blur-up. Take a param `type` that
 * can be called with 'system', which means it will use a different cloudinary
 * URL in the image.
 *
 * @param {string} filePath local file path
 * @param {'lazy'|''} [loading]
 * @param {string} alt Alt text
 * @param {string} sizes The `sizes` attribute
 * @param {string|null} srcset A `srcst` attribute
 * @param {'system'|undefined} type Image type -- 'system', or undefined meand
 * client data.
 * @returns {Promise<string>} An image tag with the "blur-up" technique.
 */
createImgTag.withoutBlur = async function (
    filePath,
    loading = '',
    alt = '',
    sizes = '',
    srcset = null,
    type = undefined
) {
    if (!alt) throw new Error('Should use `alt` text')
    const id = getFileFromPath(filePath)
    const image = cld.image(type === 'system' ?
        imageName.system(id) :
        imageName(id))

    if (!srcset) {
        srcset = type === 'system' ?
            defaultSrcset(imageName.system(id)) :
            defaultSrcset(imageName(id))
    }

    const localFile = await readFile(path.join(__dirname, 'src', filePath))
    const bigImage = sharp(localFile)
    const metadata = await bigImage.metadata()

    return `<img
        alt="${alt}"
        srcset="${srcset}"
        width=${metadata.width}
        height=${metadata.height}
        loading="${loading || 'lazy'}"
        src="${image.toURL()}"
        sizes="${sizes || siteConfig.image.sizes}"
    />`
}

/**
 * Get a default `srcset` attribute.
 *
 * @param {string} filename The cloudinary image ID.
 * @returns {string}
 */
function defaultSrcset (filename) {
    const URIs = ([(cld.image(filename)  // this is the original image
        .format('auto')
        .quality('auto')
        .toURL() + ' 1025w'
    )]).concat(getSrcset(filename, [1024, 768, 480]))

    return URIs.join(', ')
}

/**
 * Get an array of `srcset` values.
 *
 * @param {string} filename The Cloudinary image ID
 * @param {number[]} widths
 * @returns {string[]} Array of `srcset` values
 */
function getSrcset (filename, widths) {
    return widths.map(n => {
        return ((cld.image(filename)
            .format('auto')
            .quality('auto')
            .resize(scale().width(n))
            .toURL()) + ` ${n}w`)
    })
}
