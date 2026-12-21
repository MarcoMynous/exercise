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
    "Dream Body — Sign In",
    "",
    "Click the link below to securely sign in to your Dream Body account:",
    url,
    "",
    "This link expires in 10 minutes and can only be used once.",
    "If you did not request this email, you can safely ignore it.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FFF8F0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#302522;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF8F0;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#FFFFFF;border:1px solid #E2D4C5;border-radius:10px;overflow:hidden;">
            <tr>
              <td style="background-color:#722F43;padding:24px 32px;text-align:center;">
                <span style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:600;letter-spacing:0.06em;color:#FFF8F0;">Dream Body</span>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 32px 32px;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;color:#722F43;">
                  SECURE SIGN-IN
                </p>
                <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:500;line-height:1.18;color:#722F43;">
                  Your sign-in link is ready.
                </h1>
                <p style="margin:0 0 28px;font-size:15px;line-height:1.65;color:#635552;">
                  Tap the button below to access your Dream Body member dashboard. No password required.
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="center">
                      <a href="${url}" style="display:inline-block;background-color:#722F43;color:#FFF8F0;text-decoration:none;font-size:15px;font-weight:600;padding:15px 32px;border-radius:6px;">
                        Sign In to Dream Body &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#8E7F7B;">
                  This link expires in 10 minutes and can only be used once. If the button doesn&rsquo;t open, copy and paste this URL into your browser:
                </p>
                <p style="margin:8px 0 0;font-size:12px;line-height:1.5;word-break:break-all;color:#722F43;">
                  <a href="${url}" style="color:#722F43;text-decoration:underline;">${url}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background-color:#F0E4D8;padding:18px 32px;text-align:center;border-top:1px solid #E2D4C5;">
                <p style="margin:0;font-size:12px;color:#635552;">
                  Movement &middot; Nutrition &middot; Confidence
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
