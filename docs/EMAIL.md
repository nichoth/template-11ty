# email

A newsletter service (eg buttonown, mailgun) gives us a database of subscribers,
and an opt-in + unsubscribe workflow.

---------------------------

## buttondown

Need to [set the correct API version via headers](https://docs.buttondown.com/api-versioning).

I like buttondown because they handle a double opt-in confirmation process,
via email, automatically.


---------------------------------


## mailgun

In the mailgun GUI, [create a new "mailing list"](https://app.mailgun.com/mg/sending/mailing-lists).

In our Netlify API, we call [the Mailgun API to add a member](https://documentation.mailgun.com/docs/mailgun/api-reference/openapi-final/tag/Mailing-Lists/#tag/Mailing-Lists/operation/post-lists-string:list_address-members).

See [API docs for subscriptions](https://github.com/mailgun/mailgun.js?tab=readme-ov-file#mailing-list-members).

> [!NOTE]
> Mailgun does not do the double opt-in process,
> as happens with buttondown
