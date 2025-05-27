export function ContactTemplate (data:{
    from:string;  // email address
    name:string
    message:string
    domain:string;  // example.com
}) {
    const { from, domain, message, name } = data

    console.log('**msg**', message)

    const notificationFormat = message.trim()
        .replaceAll('\n', '<br />')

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
            <blockquote>
                ${notificationFormat}
            </blockquote>

            <!-- CTA -->
            <p>Just reply to this message to send a response.</p>
        </body>
    </html>
    `
}

// function quoteFormat (msg:string) {
//     // 1. Collapse newlines, handle various line endings
//     const collapsed = msg.replace(/[\r\n]+/g, '\n')

//     return collapsed
//         .trim()
//         .split(/[\r\n]+/g)
//         .map(line => '> ' + line)
//         .join('\n')
// }

// <!-- CTA -->
// <table class="body-action" align="center" width="100%" cellpadding="0" cellspacing="0">
//     <tr>
//         <td align="center">
//             <table width="100%" border="0" cellspacing="0" cellpadding="0">
//                 <tr>
//                     <td align="center">
//                         <a rel="noopener" target="_blank" href="mailto:${from}?subject=RE: Contact%20form&body=${'> ' + encodeURIComponent(message)}" style="background-color: #1F7F4C; font-size: 18px; font-family: Helvetica, Arial, sans-serif; font-weight: bold; text-decoration: none; padding: 14px 20px; color: #ffffff; border-radius: 5px; display: inline-block; mso-padding-alt: 0;">
//                             <!--[if mso]><i style="mso-font-width:100%;mso-text-raise:30pt" hidden>&emsp;</i><span style="mso-text-raise:50%;"><![endif]--><span style="mso-text-raise: 15pt;">Reply</span>
//                             <!--[if mso]></span><i style="mso-font-width:100%;" hidden>&emsp;&#8203;</i><![endif]-->
//                         </a>
//                     </td>
//                 </tr>
//             </table>
//         </td>
//     </tr>
// </table>
