import 'dotenv/config'
import esbuild from 'esbuild'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

buildGsap({ test: true })

async function buildGsap ({ test }) {
    // Need to build GSAP ourselves,
    // b/c the pre-built gsap modules throw:
    //   TypeError: Cannot set property window of #<Window> which has
    //   only a getter
    await esbuild.build({
        entryPoints: [
            path.join(__dirname, '..', 'node_modules', 'gsap', 'dist', 'gsap.js'),
            path.join(__dirname, '..', 'node_modules', 'gsap', 'dist', 'ScrollTrigger.js'),
            path.join(__dirname, '..', 'node_modules', 'gsap', 'dist', 'SplitText.js'),
        ],
        bundle: true,
        target: 'es2022',
        minify: process.env.ELEVENTY_ENV !== 'development',
        outdir: test ? __dirname : path.join(__dirname, 'public'),
        format: 'esm'
    })
}
