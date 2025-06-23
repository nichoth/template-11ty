# docs

Some notes

## web compoents

### web components + nunjucks

Can do it with

```js
// .eleventy.js
config.addJavaScriptFunction('myComponent', myComponent);

function myComponent (name) {
    return `<div>hello ${name}</div>`
}
```

then in templates:
```njk
{# index.njk #}
{% renderTemplate "njk" %}
  {{ myComponent("World") | safe }}
{% endrenderTemplate %}
```

**or shortcode**:
```js
// .eleventy.js
module.exports = function(eleventyConfig) {
  eleventyConfig.addShortcode("myElement", function() {
    return `<div>Hello from MyElement!</div>`;
  });
};
```

This means you need to define all your components statically in the config
file.

**Can also use**:
```njk
{{ myComponent("World") | safe }}
```

**pass an object**:
```njk
{{ myComponent({ name: "nichoth", age: 42 }) | safe }}
```

**You can also pass variables**:

```njk
{% set person = { name: "Nichoth", age: 42 } %}
{{ myComponent(person) | safe }}
```

### could also

Could also just create a .webc file and use your element inside:

```html
<my-element></my-element>
```


---------------------------------------------------------



## bash

Get the `type` field from package.json:

```sh
grep '"type":' "package.json" | sed 's/.*: "//' | sed 's/"[ ,}]*//'
```

The CLI works for generating base64 images

```sh
npx image.stringify dvbjyg3cm client-data/iguana -s 20
```

Need to do this in CI, add to frontmatter.

## responsive images

[According to this post](https://www.tempertemper.net/blog/using-image-aspect-ratios-to-avoiding-janky-page-loading),
we need to put a width and height in the markup.

If you set a width and height on the image, then the browser knows the
*aspect ratio*. So we can set a width in CSS, and it will know what to make the
height.

The iguana at 8px:

```js
const base64 = 'data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAGAAgDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAfEAACAgIBBQAAAAAAAAAAAAABAgADBAURBhITMUH/xAAVAQEBAAAAAAAAAAAAAAAAAAADBf/EABkRAQACAwAAAAAAAAAAAAAAAAEAAhETIf/aAAwDAQACEQMRAD8An+160zMXVeC2hEw7KWRlrcu5YjgHuYegTz8iIk6hiHqonSf/2Q=='
```


------------------------------

Need to know the width at build time, which is not possible.


```js
imgLarge.onload = async () => {
    this.state.blurry = false
    await this.reRender()
    const placeholder = this.querySelector('.placeholder')
    imgLarge.classList.add('loaded')
    if (placeholder) placeholder.appendChild(imgLarge)
}
```
