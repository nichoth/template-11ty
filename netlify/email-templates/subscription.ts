import mjml2html from 'mjml'

/**
 * Send an email notifying the client that they have a message.
 */
export function ContactTemplate (data:{
    email:string;  // the email address that signed up
    domain:string;  // example.com (the client's domain)
}) {
    return mjml2html(`
        <mj-divider border-color="#F45E43"></mj-divider>
        ${data.email}
    `)
}
