# template 11ty

A template for traditional websites, with multiple pages.

**_featuring_**

* [eleventy](https://www.11ty.dev/)
* [Pages CMS](https://pagescms.org/)
* [lightningCSS](https://github.com/5t3ph/eleventy-plugin-lightningcss)
* [esbuild](https://esbuild.github.io/) + typescript
* [stylelint](https://stylelint.io/)
* [Cloudinary Github action](https://github.com/nichoth/cloudinary-upload-action)
  for images


<details><summary><h2>Contents</h2></summary>

<!-- toc -->

- [setup](#setup)
- [Some Notes](#some-notes)
  * [the setup process](#the-setup-process)
  * [Forms & email](#forms--email)
    + [Netlify forms setup](#netlify-forms-setup)
  * [collections](#collections)
  * [conventions](#conventions)
  * [config](#config)
    + [`sizes`](#sizes)
    + [`srcset`](#srcset)
  * [CSS](#css)
    + [breakpoints](#breakpoints)
  * [CSS imports](#css-imports)
    + [example](#example)
  * [site pages](#site-pages)
  * [data](#data)
- [tangential notes](#tangential-notes)
  * [Netlify + Eleventy](#netlify--eleventy)
  * [GSAP](#gsap)
    + [scroll trigger](#scroll-trigger)
  * [social preview images](#social-preview-images)
    + [example](#example-1)
    + [See these posts](#see-these-posts)
  * [responsive images](#responsive-images)
    + [the sizes attribute](#the-sizes-attribute)
    + [x-descriptors](#x-descriptors)
    + [the `srcset` attribute](#the-srcset-attribute)
  * [caching](#caching)
  * [docs](#docs)
    + [Paired Shortcodes](#paired-shortcodes)
    + [Eleventy and template extends](#eleventy-and-template-extends)
  * [preload images](#preload-images)

<!-- tocstop -->

</details>


------------------------------------------------------------


## setup

1. [ ] Set environment variables -- `mv .env.example .env`, + edit `.env`
       * Need both `NODE_ENV` and `ELEVENTY_ENV`
1. [ ] Setup package.json -- `npm init`
1. [ ] Create docs -- `mv README.example.md README.md`
1. [ ] Setup `npm` -- `mv .npmrc.example .npmrc` + add anything to `.npmrc`,
       if necessary
1. [ ] Set the environment variables in Github -- see the file `.env.example`.
       Be sure that `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_API_KEY` are Github
       "variables", not secrets. `CLOUDINARY_API_SECRET` is the secret value.
1. [ ] Set env variables in Netlify
1. [ ] Setup [form handling in Netlify](https://docs.netlify.com/forms/setup/).
       See the [`submission-created`](./netlify/functions/submission-created.ts)
       file for server-side form handling.
1. [ ] Set client variables in [_data/client.js](./src/_data/client.js).
       This includes the client's email address.
1. [ ] Set the front-end variables in [_data/site.js](./src/_data/site.json)
1. [ ] Add badges to the README file: Netlify status and Cloudinary upload status.
       See the formulate website repo.
1. [ ] Set the doamin in [functions/util](./netlify/functions/util.ts)

The Cloudinary assets (used in the github action) are set based on the repo's
name. As long as you don't have multiple repos with the same name, there won't
be conflicts.


------------------------------------------------


## Some Notes

Use a different account for each service for each client.


### the setup process

See the `docs/README.md` file in formulate repo.


----------------------------------------------------------


### Forms & email

See [litmus.com](https://litmus.com/blog/a-guide-to-bulletproof-buttons-in-email-design)
article about designing buttons in emails.

See [this nice article](https://css-tricks.com/using-netlify-forms-and-netlify-functions-to-build-an-email-sign-up-widget/).

#### Add a subject, etc

See [CSS Tricks article](https://css-tricks.com/snippets/html/mailto-links/).


#### [Netlify forms setup](https://docs.netlify.com/forms/setup/)

This is the article I followed to setup Netlify forms --
[Using Netlify Forms and Netlify Functions to Build an Email Sign-Up Widget](https://css-tricks.com/using-netlify-forms-and-netlify-functions-to-build-an-email-sign-up-widget/)

We want to use a Github action to listen for new posts, and send an email to
the newlsetter subscribers if we get a new post.

In the Github action, will need to fetch the list of emails.

Should call the buttondown API for this.

Replace `{site_id}` and `{form_id}` with your actual values. You can find
them both in the netlify GUI.


### Collections

The 11ty
[collections are defined with tags](https://11ty.rocks/posts/creating-and-using-11ty-collections/).
For example, [in blog.json](./src/blog/blog.json), all posts in that directory
get a tag of `blog`.

### Conventions

[The github action](./.github/workflows/cloudinary.yml) saves all images with a
prefix of the repository name, for example `company.image.jpg`. Any non-client
images should be saved with a prefix of `system`, eg `system.image-name.jpg`.

### config
Some config data is in [src/_data/config.js](./src/_data/config.js). 

#### `sizes`

Use the config file to set the `sizes` media query used in `img` tags.
By default it is

```
(max-width:600px) 100vw, 50vw
```

Which means that if the screen is smaller than 600px, the image will be `100vw`,
and if the screen is larger than 600px, the image will be `50vw`.

#### `srcset`

By default the `srcset` attribute on images will be like:

```
https://res.cloudinary.com/.../image-name 1025w,
https://res.cloudinary.com/.../image-name 1024w,
https://res.cloudinary.com/.../image-name 768w,
https://res.cloudinary.com/.../image-name 480w
```

Modify the function `.addShortCode('cloudinary` function in
[eleventy.config.js](./eleventy.config.js) to change this.

### CSS

#### breakpoints

The lightningCSS plugin
[includes support for custom media queries](https://github.com/5t3ph/eleventy-plugin-lightningcss?tab=readme-ov-file#features)
by default.

Define your breakpoints in
[src/style.css](https://github.com/nichoth/template-11ty/blob/main/src/style.css#L24).
See [line 257](./src/style.css#L257) for an example.

See
[lightning CSS docs](https://lightningcss.dev/transpilation.html#custom-media-queries).


### CSS imports

Use the `@import` word in CSS. The CSS build process will automatically bundle
any `@imports` in the stylesheet, because we are using
[lightning CSS](https://github.com/5t3ph/eleventy-plugin-lightningcss?tab=readme-ov-file#features).

#### example

```css
@import url("@substrate-system/a11y");  /* a11y */
@import url("@substrate-system/css-normalize");  /* normalize */
```



### site pages

Any pages should go in the `src/pages/` folder. They will be compiled correctly
to individual pages on the site, because we are using the `permalink` field
in each file.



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

## Tangential Notes

### Netlify + Eleventy

See
[the article, *Running Netlify Dev and Eleventy Two or More Times At Once*](https://www.raymondcamden.com/2021/12/10/running-netlify-dev-and-eleventy-two-or-more-times)

The command:

```sh
npx ntl dev -c "eleventy --serve --quiet"
```

> The `-c` command tells Netlify's CLI what command to use to run my static site
> generator. This will run Eleventy and then fire up Netlify's local
> development server as well.


### GSAP

See [the docs](https://gsap.com/resources/get-started/).

> Although GSAP can animate almost every CSS property, we recommend sticking to
> transforms and opacity when possible. Properties like `filter` and `boxShadow`
> are CPU-intensive for browsers to render.

#### scroll trigger

* [Scrub - ScrollTrigger](https://codepen.io/GreenSock/pen/WNvVOWw)
* [Animate Based on Scroll Velocity (Skew)](https://codepen.io/GreenSock/pen/eYpGLYL)


## social preview images

* recommended resolution is `1200 x 630`
* aspect ratio is `1.91:1`

### example

>
> [!NOTE]
> You'll notice that I have merged the OpenGraph tags:
> `name="twitter:image" property="og:image"`
>

```html
<meta
  name="twitter:image"
  property="og:image"
  content="{{ site.cloudinary_url }}w_1200,f_auto/l_juanfernandes-logo,w_100,g_south_east,x_60,y_40/l_text:Georgia_80_bold_center:{{ title }},co_rgb:eee,c_fit,w_600/{{ postImage }}"
/>

<meta name="twitter:image:alt" property="og:image:alt" content="{{ title }}" />
```


### See these posts

* [braydoncoyer.dev](https://www.braydoncoyer.dev/blog/how-to-dynamically-create-open-graph-images-with-cloudinary-and-next-js).
* [juanfernandes.uk/blog/automated-open-graph-images-with-11ty...](https://www.juanfernandes.uk/blog/automated-open-graph-images-with-11ty-and-cloudinary/)


-------------------------------------------------------------------------


## Responsive Images

Two things to think about -- `sizes` attribute and `srcset` attribute.

> On browsers supporting `srcset`, src is treated like a candidate image with a
> pixel density descriptor `1x`, unless an image with this pixel density
> descriptor is already defined in `srcset`, or unless `srcset` contains
> `w` descriptors.

```html
<!--
  if viewport is less than 600px, then the image should be 100vw wide,
  if > 600px, then it will be 50vw
  The browser will pick from the available sources in `srcset` to
  find the one that best matches the image size given the screen size
-->
<img
    alt="test picture"
    srcset="/aaa-1024.jpg 1024w, /aaa-768.jpg 768w, /aaa-480.jpg 480w"
    sizes="(width <= 600px) 100vw, 50vw"
    src="/aaa.jpg"
    decoding="auto"
    loading="lazy"
    fetchpriority="low"
/>
```

### [the sizes attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#sizes)

> One or more strings separated by commas, indicating a set of source sizes.
> Each source size consists of:
>   1. A media condition. This must be omitted for the last item in the list.
>   1. A source size value.


> Media Conditions describe properties of the viewport, not of the image.

> the source size descriptor is used to specify the width to use for the image

For example, `(max-width: 600px) 100vw, 50vw` uses a source of 100vw
width if the viewport is not higher than 600px, if the viewport is greater than
`600px`, then it wants to use a size of 50vw.

> [!NOTE]
> The media condition must be omitted for the last item in the list.

> [!NOTE]
> If the srcset attribute is absent, or contains no values with a width
> descriptor, then the sizes attribute has no effect.


#### [x-descriptors](https://www.debugbear.com/blog/responsive-images#x-descriptors)

> X-descriptors allow you to serve responsive images for devices with various
> device pixel ratios (DPR).

We're using an `x-descriptor`, `2x`, for the `srcset` in the logo.



#### [the `srcset` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#srcset)

Indicate the possible image sources.

>
> One or more strings separated by commas. Each string is composed of:
>   1. A URL to an image
>   1. Optional, a whitespace followed by one of: a width descriptor or a pixel
>      density descriptor.
>


> It is incorrect to mix width descriptors and pixel density descriptors in the
> same srcset attribute.

> [!NOTE]  
> If the srcset attribute uses width descriptors, the sizes attribute must also
> be present, or the srcset itself will be ignored.



### caching

* [Caching best practices & max-age gotchas](https://jakearchibald.com/2016/caching-best-practices/)
* [Caching headers: A practical guide for frontend developers](https://blog.logrocket.com/caching-headers-a-practical-guide-for-frontend-developers/)
* [MDN ETag docs](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)



### docs

#### [Paired Shortcodes](https://v0-7-1.11ty.dev/docs/shortcodes/#paired-shortcodes)

> Paired Shortcodes have a start and end tag—and allow you to nest other
> template content inside!

#### [Eleventy and template extends](https://ramono.me/blog/eleventy-and-extends/)

About `extends` vs `layout` property.

* [GH issue about `extends` vs `layout`](https://github.com/11ty/eleventy/issues/2611)

### preload images

This is how we got to 100% on all lighthouse scores.

```html
<head>
  <link
    rel="preload"
    as="image"
    href="wolf.jpg"
    imagesrcset="wolf_400px.jpg 400w, wolf_800px.jpg 800w, wolf_1600px.jpg 1600w"
    imagesizes="50vw"
  >
</head>
```

Use the shortcode to get a preload tag.

```njk
{% block head %}
    {% preload '/assets/system/landing.jpg', 'A kitchen', 'system', 100vw %}
{% endblock %}
```
