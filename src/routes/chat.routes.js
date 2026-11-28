import { Router } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import { Chat } from '../models/chat.js';
import { User } from '../models/user.js';

const router = Router();
router.get('/:targetUserId', async (req, res) => {
    const { targetUserId } = req.params;
    const userId = req.user._id;
    try {
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return sendError(res, 'target user not found', 404);
        }
        let chat = await Chat.findOne({ participants: { $all: [userId, targetUserId] } }).populate({ path: 'messages.senderId', select: 'firstName photoUrl' });
        if (!chat) {
            chat = new Chat({ participants: [userId, targetUserId], messages: [] });
            await chat.save();
        }
        return sendSuccess(res, 200, 'Chat fetched successfully', { chat, targetUser: { photoUrl: targetUser.photoUrl, name: targetUser.firstName } });

    } catch (error) {
        console.log(error);
        return sendError(res, 500, 'Error finding a chat record ' + error.message);
    }
});
export default router;
