// @ts-check
import 'dotenv/config'
import esbuild from 'esbuild'
import lightningCSS from '@11tyrocks/eleventy-plugin-lightningcss'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// @ts-check
/** @param {import("@11ty/eleventy").UserConfig} config */
export default async function (config) {
    // config.addPassthroughCopy('src/*.ts')
    config.addTemplateFormats('ts')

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

    const pathParts = _path.split('src')
    const tail = pathParts.pop()

    return async () => {
        await esbuild.build({
            target: 'es2022',
            entryPoints: [_path],
            outfile: path.join(__dirname, 'public',
                ...tail.split('/').filter(Boolean)),
            format: 'esm',
            bundle: true,
            minify: !(process.env.ELEVENTY_ENV === 'development')
        })
    }
}
