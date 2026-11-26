import { SendEmailCommand } from '@aws-sdk/client-ses';
import { sesClient } from './sesClient.js';

const createSendEmailCommand = (toAddress, fromAddress, subject, htmlBody, textBody) => {
    return new SendEmailCommand({
        Destination: {
            ToAddresses: [toAddress],
        },
        Message: {
            Body: {
                Html: {
                    Charset: 'UTF-8',
                    Data: htmlBody,
                },
                Text: {
                    Charset: 'UTF-8',
                    Data: textBody,
                },
            },
            Subject: {
                Charset: 'UTF-8',
                Data: subject,
            },
        },
        Source: fromAddress,
    });
};

/**
 * Build a professional HTML email wrapper.
 * @param {string} heading - Bold heading text
 * @param {string} bodyContent - Inner HTML content (paragraphs, etc.)
 * @param {object} [options]
 * @param {string} [options.ctaText] - Call-to-action button label
 * @param {string} [options.ctaUrl] - Call-to-action button URL
 */
const buildEmailHtml = (heading, bodyContent, options = {}) => {
    const { ctaText, ctaUrl } = options;
    const ctaButton = ctaText && ctaUrl
        ? `<tr>
               <td style="padding: 24px 0 0;">
                   <a href="${ctaUrl}"
                      style="display: inline-block; background-color: #4F46E5; color: #ffffff;
                             font-size: 16px; font-weight: 600; text-decoration: none;
                             padding: 12px 32px; border-radius: 8px;">
                       ${ctaText}
                   </a>
               </td>
           </tr>`
        : '';

    return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f4f4f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f7; padding: 32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #4F46E5, #7C3AED); padding: 32px 40px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.3px;">
                                ⚡ CodeCollab
                            </h1>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 40px;">
                            <h2 style="margin: 0 0 16px; color: #1a1a2e; font-size: 20px; font-weight: 700;">
                                ${heading}
                            </h2>
                            <div style="color: #4a4a68; font-size: 15px; line-height: 1.7;">
                                ${bodyContent}
                            </div>
                            ${ctaButton}
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f9fafb; padding: 24px 40px; border-top: 1px solid #e5e7eb;">
                            <p style="margin: 0; color: #9ca3af; font-size: 12px; line-height: 1.6; text-align: center;">
                                You're receiving this because you have an account on CodeCollab.<br>
                                © ${new Date().getFullYear()} CodeCollab &middot; <a href="https://codecollab.space" style="color: #6366f1; text-decoration: none;">codecollab.space</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
};

const run = async (subject, body, toEmailId, options = {}) => {
    const htmlBody = buildEmailHtml(subject, body, options);
    const textBody = body.replace(/<[^>]*>/g, ''); // strip HTML for plain-text fallback

    const sendEmailCommand = createSendEmailCommand(
        toEmailId,
        'support@codecollab.space',
        subject,
        htmlBody,
        textBody
    );

    try {
        return await sesClient.send(sendEmailCommand);
    } catch (caught) {
        if (caught instanceof Error && caught.name === 'MessageRejected') {
            /** @type { import('@aws-sdk/client-ses').MessageRejected} */
            const messageRejectedError = caught;
            return messageRejectedError;
        }
        throw caught;
    }
};

export { run, buildEmailHtml };