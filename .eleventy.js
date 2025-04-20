// @ts-check
import lightningCSS from '@11tyrocks/eleventy-plugin-lightningcss'

/**
 * __lightnincCSS__
 * {@link https://github.com/5t3ph/eleventy-plugin-lightningcss | lightningCSS}
 *
 * Enables the following flags by default:
 *   - bundling - enables including other files via the `@import` syntax
 *   - nesting
 *   - minify
 *   - custom media queries
 */

export default async function (eleventyConfig) {
	eleventyConfig.addPlugin(lightningCSS)

	eleventyConfig.setInputDirectory('src')
	eleventyConfig.setOutputDirectory('public')
}
