## the blog

<ul>
    {% for post in collections.blog %}
    {{ console.log( "Cabin" ) }}
    <li>
        {{ post.data.title }}
    </li>
    {% endfor %}
</ul>
