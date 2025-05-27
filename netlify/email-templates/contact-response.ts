export function ContactResponse ({
    date,  // date, in normal format
    responseTo  // their email address
}:{ date:string, responseTo:string }) {
    const email = '&lt;noreply@template-11ty.xyz&gt'

    return `
        <div style="font-family: Arial, sans-serif; font-size: 14px;"><br></div>

        <!-- the reply message -->
        <div style="font-family: Arial, sans-serif; font-size: 14px;">
            aaaa bbbb
        </div>

        <!-- the quote -->
        <div class="quote">
            On ${date}, ${responseTo} ${email}; wrote:<br>

            <blockquote class="protonmail_quote" type="cite">

                <h1>You've got mail.</h1>
                <p>
                    abc (abc@123.com) submitted the contact form on template-11ty.xyz.
                </p>


                <h2>The Message</h2>
                <blockquote>
                    hello world.
                </blockquote>

                <table cellspacing="0" cellpadding="0" width="100%" align="center" class="body-action">
                    <tbody><tr>
                        <td align="center">
                            <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                <tbody><tr>
                                    <td align="center">
                                        <a style="background-color: #1F7F4C; font-size: 18px; font-family: Helvetica, Arial, sans-serif; font-weight: bold; text-decoration: none; padding: 14px 20px; color: #ffffff; border-radius: 5px; display: inline-block; mso-padding-alt: 0;" href="mailto:abc@123.com?subject=RE: Contact%20form&amp;body=&gt; hello%20world." target="_blank" rel="noreferrer nofollow noopener">
                                            <span style="mso-text-raise: 15pt;">Reply</span>

                                        </a>
                                    </td>
                                </tr>
                            </tbody></table>
                        </td>
                    </tr>
                </tbody></table>




            </blockquote><br>
        </div>
    `
}
