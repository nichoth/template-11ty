# template 11ty

A template for traditional websites, with multiple pages.

**_featuring_**

* [eleventy](https://www.11ty.dev/)
* [Pages CMS](https://pagescms.org/)
* [lightningCSS](https://github.com/5t3ph/eleventy-plugin-lightningcss)
* [esbuild](https://esbuild.github.io/) + typescript
* [stylelint](https://stylelint.io/)
* [use cloudinary](https://github.com/nichoth/cloudinary-upload-action) for
  images


<details><summary><h2>Contents</h2></summary>

<!-- toc -->

- [Use](#use)
- [Some Notes](#some-notes)
  * [CSS imports](#css-imports)

<!-- tocstop -->

</details>

## Use

1. Use the template button in Github
1. Set environment variables -- `mv .env.example .env`, + edit `.env`
1. Setup package.json -- `npm init`
1. Create docs -- `mv README.example.md README.md`

## Some Notes

### conventions
[The github action](./.github/workflows/cloudinary.yml) saves all images with a
prefix of the repository name, for example `company.image.jpg`. Any non-client
images should be saved with a prefix of `system`, eg `system.image-name.jpg`.

### CSS imports
Use the `@import` word in CSS. The CSS build process will automatically bundle
any `@imports` in the stylesheet, because we are using [lightning CSS](https://github.com/5t3ph/eleventy-plugin-lightningcss?tab=readme-ov-file#features).

#### example

```css
/* a11y */
@import url("../node_modules/@substrate-system/a11y/dist/index.min.css");
/* normalize */
@import url("../node_modules/@substrate-system/css-normalize/dist/index.min.css");
```

### site pages

Any pages should go in the `src/pages/` folder. They will be compiled correctly
to individual pages on the site.

### data

Put arbitrary data in the `src/_data` folder. You can access it in templates
like this:

```html
<title>{{ site.title }}</title>
```

given a `_data` folder like this:

```
src/_data
├── client.js
└── site.json
```
