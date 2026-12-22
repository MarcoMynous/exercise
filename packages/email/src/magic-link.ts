import { sendEmail } from "./mailer";

export interface SendMagicLinkEmailInput {
  email: string;
  url: string;
}

export async function sendMagicLinkEmail({
  email,
  url,
}: SendMagicLinkEmailInput) {
  const subject = "Your Dream Body sign-in link";

  const text = [
    "Dream Body. — Movement · Nutrition · Wellness",
    "",
    "Your journey awaits.",
    "You're one step away from accessing your wellness experience.",
    "Select the link below to securely sign in to your account:",
    url,
    "",
    "This is a secure, single-use sign-in link that expires in 10 minutes.",
    "If you didn't request this email, you can safely ignore it.",
    "",
    "Here's to becoming your strongest self.",
    "The Dream Body Team",
    "",
    "Move intentionally. Nourish yourself. Grow confidently.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F3F5F1;font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#252B25;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3F5F1;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E3E8E0;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#722F43;padding:26px 32px;text-align:center;">
                <span style="font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;font-size:28px;font-weight:600;letter-spacing:0.03em;color:#FFFFFF;">Dream Body.</span>
                <p style="margin:6px 0 0;font-size:10px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:#EAF0E7;">MOVEMENT &middot; NUTRITION &middot; WELLNESS</p>
              </td>
            </tr>
            <tr>
              <td style="padding:38px 36px 32px;text-align:center;">
                <div style="display:inline-block;width:52px;height:52px;line-height:52px;border-radius:999px;background-color:#EAF0E7;color:#35483B;font-size:22px;margin-bottom:20px;">&#9993;</div>
                <h1 style="margin:0 0 12px;font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;font-size:34px;font-weight:500;line-height:1.14;color:#252B25;">
                  Your journey awaits.
                </h1>
                <p style="margin:0 0 8px;font-size:15px;line-height:1.65;color:#626B61;">
                  You&rsquo;re one step away from accessing your wellness experience.
                </p>
                <p style="margin:0 0 28px;font-size:15px;line-height:1.65;color:#626B61;">
                  Select the button below to securely sign in to your account.
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="center">
                      <a href="${url}" style="display:inline-block;background-color:#722F43;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:600;padding:15px 32px;border-radius:10px;">
                        Sign in to your account &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#626B61;">
                  This is a secure, single-use sign-in link that expires in 10 minutes. If you didn&rsquo;t request this email, you can safely ignore it.
                </p>
                <p style="margin:12px 0 0;font-size:12px;line-height:1.5;word-break:break-all;color:#722F43;">
                  <a href="${url}" style="color:#722F43;text-decoration:underline;">${url}</a>
                </p>
                <p style="margin:26px 0 0;font-size:14px;line-height:1.6;color:#252B25;font-weight:500;">
                  Here&rsquo;s to becoming your strongest self.<br />
                  <span style="color:#626B61;font-weight:400;">The Dream Body Team</span>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background-color:#EAF0E7;padding:20px 32px;text-align:center;border-top:1px solid #E3E8E0;">
                <p style="margin:0;font-size:12.5px;font-weight:600;color:#35483B;">
                  Move intentionally. Nourish yourself. Grow confidently.
                </p>
                <p style="margin:6px 0 0;font-size:11.5px;color:#626B61;">
                  Help &amp; Support &middot; Privacy Policy
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return sendEmail({ to: email, subject, html, text });
}
