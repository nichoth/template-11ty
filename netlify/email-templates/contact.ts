export function ContactTemplate (data:{
    from:string;  // email address
    name:string
    message:string
    domain:string;  // example.com
}) {
    const { from, domain, message, name } = data

    return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
    <html dir="ltr" lang="en">
        <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type" />
            <meta name="x-apple-disable-message-reformatting" />
        </head>

        <body>
            <h1>You've got mail.</h1>
            <p>
                ${name} (${from}) submitted the contact form on ${domain}.
            </p>

            <!-- the message -->
            <h2>The Message</h2>
            <p>
                ${message}
            </p>

            <table class="body-action" align="center" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                    <td align="center">
                        <table width="100%" border="0" cellspacing="0" cellpadding="0">
                            <tr>
                                <td align="center">
                                    <p>
                                        ${message}
                                    </p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    `
}
