import cron from 'node-cron';
import { startOfDay, subDays, endOfDay } from 'date-fns';
import { STATUS } from './constants.js';
import { ConnectionRequest } from '../models/connectionRequest.js';
import { run as sendEmail } from './sendEmail.js';


cron.schedule('0 10 * * *', async () => {
    try {
        const previousDay = subDays(new Date(), 1);
        const previousDayStart = startOfDay(previousDay);
        const previousDayEnd = endOfDay(previousDay);

        const pendingRequests = await ConnectionRequest.find({
            status: STATUS.INTERESTED,
            createdAt: {
                $gte: previousDayStart,
                $lte: previousDayEnd
            }
        }).populate('toUserId');
        const emailList = [...new Set(pendingRequests.map((req) => req.toUserId.emailId))];
        for (const email of emailList) {
            try {
                const count = pendingRequests.filter((req) => req.toUserId.emailId === email).length;
                const res = await sendEmail(
                    'You have pending connection requests!',
                    `<p>You have <strong>${count}</strong> new connection request${count > 1 ? 's' : ''} waiting for your response.</p>
                     <p>Log in to your CodeCollab portal to review and respond — don't keep your future collaborators waiting! 🚀</p>`,
                    email,
                    { ctaText: 'View Requests', ctaUrl: 'https://codecollab.space/requests' }
                );
                console.log('email sent', res);
            } catch (error) {
                console.log(error);
            }
        }
    } catch (error) {
        console.log(error);
    }
});