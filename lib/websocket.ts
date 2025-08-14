// lib/websocket.ts
import { Server } from 'socket.io';
import dbConnect from './dbConnect';
import MessageSchema from '@models/MessageSchema';

let io: Server;

export const initWebSocket = (server: any) => {
  io = new Server(server, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join a room for private messaging
    socket.on('joinRoom', async ({ userId, doctorId }) => {
      const roomId = [userId, doctorId].sort().join('-');
      socket.join(roomId);
      console.log(`User ${userId} joined room ${roomId}`);

      // Fetch message history
      await dbConnect();
      const messages = await MessageSchema.find({
        $or: [
          { senderId: userId, receiverId: doctorId },
          { senderId: doctorId, receiverId: userId }
        ]
      }).sort('createdAt');

      socket.emit('messageHistory', messages);
    });

    // Handle new messages
    socket.on('sendMessage', async ({ senderId, receiverId, content }) => {
      await dbConnect();
      const newMessage = new MessageSchema({
        senderId,
        receiverId,
        content,
        status: 'sent'
      });
      await newMessage.save();

      const roomId = [senderId, receiverId].sort().join('-');
      io.to(roomId).emit('newMessage', newMessage);
    });

    // Handle message read status
    socket.on('markAsRead', async ({ messageId, userId }) => {
      await dbConnect();
      const message = await MessageSchema.findByIdAndUpdate(
        messageId,
        { status: 'read', readAt: new Date() },
        { new: true }
      );
      
      if (message) {
        const roomId = [userId, message.senderId].sort().join('-');
        io.to(roomId).emit('messageRead', message);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};