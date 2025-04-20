/** @param {import("@11ty/eleventy").UserConfig} eleventyConfig */
export default async function(config) {
    config.setOutputDirectory('public')
    config.setInputDirectory('src')
    config.setTemplateFormats("html,liquid,njk")
}
