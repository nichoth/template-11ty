---
title: index
tags: ['index']
---

## the blog

<ul>
    {% for post in collections.post %}
        <li>
            {{ post.data.title }}
        </li>
    {% endfor %}
</ul>
