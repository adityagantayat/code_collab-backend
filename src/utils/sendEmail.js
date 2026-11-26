import { SendEmailCommand } from '@aws-sdk/client-ses';
import { sesClient } from './sesClient.js';

const createSendEmailCommand = (toAddress, fromAddress) => {
    return new SendEmailCommand({
        Destination: {
            /* required */
            CcAddresses: [
                /* more items */
            ],
            ToAddresses: [
                toAddress,
                /* more To-email addresses */
            ],
        },
        Message: {
            /* required */
            Body: {
                /* required */
                Html: {
                    Charset: 'UTF-8',
                    Data: '<h1>This is the email body in html format</h1>',
                },
                Text: {
                    Charset: 'UTF-8',
                    Data: 'TEXT_FORMAT_BODY',
                },
            },
            Subject: {
                Charset: 'UTF-8',
                Data: 'EMAIL FROM SES',
            },
        },
        Source: fromAddress,
        ReplyToAddresses: [
            /* more items */
        ],
    });
};
const run = async () => {
    const sendEmailCommand = createSendEmailCommand(
        'adityagantayat.dev@gmail.com',
        'adi@codecollab.space',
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

// snippet-end:[ses.JavaScript.email.sendEmailV3]
export { run };