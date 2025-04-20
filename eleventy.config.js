// @ts-check
import 'dotenv/config'
import esbuild from 'esbuild'
import lightningCSS from '@11tyrocks/eleventy-plugin-lightningcss'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * __lightningCSS__
 * See {@link https://github.com/5t3ph/eleventy-plugin-lightningcss | Lightning CSS docs}
 *
 * enables the following LightningCSS flags by default:
 *   - bundling - enables including other files via the `@import` syntax
 *   - nesting
 *   - minify
 *   - custom media queries
*/

/** @param {import("@11ty/eleventy").UserConfig} config */
export default async function (config) {
    config.addTemplateFormats(['ts', 'md', 'html'])

    config.addExtension('ts', {
        outputFileExtension: 'js',
        compile: jsCompiler
    })

    config.setInputDirectory('src')
    config.setOutputDirectory('public')

    config.addPlugin(lightningCSS)

    return {
        dir: {
            input: 'src',
            output: 'public'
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
    const pathContainingFile = tail.split('/')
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
