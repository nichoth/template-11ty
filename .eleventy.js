import lightningCSS from '@11tyrocks/eleventy-plugin-lightningcss'

export default async function(eleventyConfig) {
	eleventyConfig.addPlugin(lightningCSS)

	// Configure Eleventy
	eleventyConfig.setInputDirectory('src')
	eleventyConfig.setOutputDirectory('public')
}
