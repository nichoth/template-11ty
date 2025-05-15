import mjml2html from 'mjml'
// import { CLIENT } from '../util'

/**
 * Send an email notifying the client that they have a message.
 */
export function ContactTemplate (data:{
    email:string;
    domain:string;  // example.com (the client's domain)
}) {
    return mjml2html(`
        <mjml>
            <mj-head>
                <mj-title>Incoming Email</mj-title>
            </mj-head>

            <mj-body>
            <mj-section>
                <mj-column>
                    <mj-text
                        align="center"
                        font-style="italic"
                        font-size="20px"
                        color="#626262"
                    >
                        Incoming email
                    </mj-text>

                    <mj-text font-style="italic">From</mj-text>
                    <mj-text>${data.email}</mj-text>

                    <mj-text color="#525252">
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit. Proin rutrum enim eget magna efficitur, eu
                            semper augue semper. Aliquam erat volutpat. Cras id
                            dui lectus. Vestibulum sed finibus lectus, sit amet
                            suscipit nibh. Proin nec commodo purus. Sed eget
                            nulla elit. Nulla aliquet mollis faucibus.
                    </mj-text>
                </mj-column>
            </mj-section>
            </mj-body>
        </mjml>
    `)
}

// export function _ContactTemplate (data:{
//     email:string;  // email address
//     domain:string;  // example.com
// }) {
//     const { email, domain } = data

//     return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
//     <html dir="ltr" lang="en">
//         <head>
//             <meta content="text/html; charset=UTF-8" http-equiv="Content-Type" />
//             <meta name="x-apple-disable-message-reformatting" />
//         </head>

//         <body>
//             <h1>You've got mail.</h1>
//             <p>
//                 Someone submitted the contact from on ${domain}.
//             </p>

//             <!-- Action -->
//             <table class="body-action" align="center" width="100%" cellpadding="0" cellspacing="0">
//             <tr>
//                 <td align="center">
//                     <!-- Border based button https://litmus.com/blog/a-guide-to-bulletproof-buttons-in-email-design -->
//                     <table width="100%" border="0" cellspacing="0" cellpadding="0">
//                         <tr>
//                             <td align="center">
//                                 <p>
//                                     <a href="${loginLink}" class="button">
//                                         Click here login
//                                     </a>
//                                 </p>
//                                 <p>
//                                     This link is only valid for the next 5
//                                     minutes.
//                                 </p>
//                             </td>
//                         </tr>
//                     </table>
//                 </td>
//             </tr>
//             </table>

//             <p>Thanks!</p>
//         </body>
//     </html>
//     `
// }
