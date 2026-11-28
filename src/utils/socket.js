import { Server } from 'socket.io';
import { Chat } from '../models/chat.js';

export const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
            credentials: true,
        },
    });
    io.on('connection', (socket) => {
        console.log('A user connected', socket.id);
        socket.on('joinChat', ({ userId, targetUserId }) => {
            const roomId = [userId, targetUserId].sort().join('_');
            socket.join(roomId);
            console.log(roomId);
        });
        socket.on('sendMessage', async ({ userId, targetUserId, text }) => {
            const roomId = [userId, targetUserId].sort().join('_');
            try {
                const chat = await Chat.findOne({
                    participants: { $all: [userId, targetUserId] }
                });
                if (!chat) {
                    chat = new Chat({
                        participants: [userId, targetUserId],
                        messages: []
                    });
                }
                chat.messages.push({ text, senderId: userId });
                const savedChat = await (await chat.save()).populate('messages.senderId', 'firstName photoUrl');
                io.to(roomId).emit('messageReceived', savedChat.messages[savedChat.messages.length - 1]);
            } catch (error) {
                console.log(error);
            }
        });
        socket.on('disconnect', () => { });
    });
};