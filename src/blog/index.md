## the blog

<ul>
    {% for post in collections.blog %}
    <li>
        {{ post.data.title }}
    </li>
    {% endfor %}
</ul>
