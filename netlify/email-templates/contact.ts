export function ContactTemplate (data:{
    email:string;  // email address
    name:string
    message:string
    domain:string;  // example.com
}) {
    const { email, domain, message, name } = data

    return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
    <html dir="ltr" lang="en">
        <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type" />
            <meta name="x-apple-disable-message-reformatting" />
        </head>

        <body>
            <h1>You've got mail.</h1>
            <p>
                Someone submitted the contact from on ${domain}.
            </p>

            <!-- Action -->
            <table class="body-action" align="center" width="100%" cellpadding="0" cellspacing="0">
            <tr>
                <td align="center">
                    <!-- Border based button https://litmus.com/blog/a-guide-to-bulletproof-buttons-in-email-design -->
                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                        <tr>
                            <td align="center">
                                <h2>The message</h2>
                                <p>
                                    ${message}
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            </table>

            <p>Thanks!</p>
        </body>
    </html>
    `
}
