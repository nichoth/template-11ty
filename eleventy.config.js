// @ts-check
/** @param {import("@11ty/eleventy").UserConfig} config */
export default async function(config) {
    config.setInputDirectory('src')
    config.setIncludesDirectory('_includes')
    config.setOutputDirectory('public')
    config.setTemplateFormats("html,liquid,njk")
}
