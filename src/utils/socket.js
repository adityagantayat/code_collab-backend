import { Server } from 'socket.io';

export const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
            credentials: true,
        },
    });
    io.on('connection', (socket) => {
        console.log('A user connected', socket.id);
        socket.on('joinChat', ({ name, userId, targetUserId }) => {
            const roomId = [userId, targetUserId].sort().join('_');
            socket.join(roomId);
            console.log(name, roomId);
        });
        socket.on('sendMessage', ({ name, userId, targetUserId, text }) => {
            const roomId = [userId, targetUserId].sort().join('_');
            io.to(roomId).emit('messageReceived', { name, text, senderId: userId, timestamp: Date.now() });
        });
        socket.on('disconnect', () => { });
    });
};