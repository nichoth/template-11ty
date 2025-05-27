export function ContactTemplate (data:{
    from:string;  // email address of the user/customer
    name:string;  // user-submitted data
    message:string;  // from the user
    date:string;  // date the form was submitted
}) {
    const { from, message, name, date } = data

    const notificationFormat = message.trim().replaceAll('\n', '<br />')

    return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
    <html dir="ltr" lang="en">
        <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type" />
            <meta name="x-apple-disable-message-reformatting" />
        </head>

        <body>
            <p>
                On ${date}, ${name} &lt;${from}&gt; wrote:
            </p>

            <!-- the message -->
            <blockquote>
                ${notificationFormat}
            </blockquote>
        </body>
    </html>
    `
}
