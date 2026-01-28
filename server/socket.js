import { Server as SocketIoServer } from 'socket.io';
import Message from './models/MessagesModel.js';
import Channel from './models/ChannelModel.js';

const userSocketMap = new Map();

const setupSocket = (server) => {
    const io = new SocketIoServer(server, {
        cors: {
            origin: process.env.ORIGIN,
            methods: ["GET", "POST"],
            credentials: true, 
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.handshake.query.userId;
        if (userId) {
            userSocketMap.set(userId, socket.id);
            console.log(`User connected: ${userId} with socket ID ${socket.id}`);
        } else {
            console.log("User ID not provided during connection");
        }

        socket.on("sendMessage", async (message) => sendMessage(io, message));
        socket.on("send-channel-message", async (message) => sendChannelMessage(io, message));

        socket.on("disconnect", () => handleDisconnect(socket));
    });

    return io; // ✅ Return io instance if needed elsewhere
};

const handleDisconnect = (socket) => {
    console.log(`User disconnected: ${socket.id}`);
    for (const [userId, socketId] of userSocketMap.entries()) {
        if (socketId === socket.id) {
            userSocketMap.delete(userId);
            console.log(`User ${userId} disconnected`);
            break;
        }
    }
};

const sendMessage = async (io, message) => {
    const senderSocketId = userSocketMap.get(message.sender);
    const recipientSocketId = userSocketMap.get(message.recipient);

    const createdMessage = await Message.create(message);
    const messageData = await Message.findById(createdMessage._id)
        .populate("sender", "id email firstName lastName image color")
        .populate("recipient", "id email firstName lastName image color");

    if (recipientSocketId) {
        io.to(recipientSocketId).emit("receiveMessage", messageData);
    }
    if (senderSocketId) {
        io.to(senderSocketId).emit("receiveMessage", messageData);
    }
};

const sendChannelMessage = async (io, message) => {
    const { channelId, sender, messageType, fileUrl } = message;
    const createdMessage = await Message.create({
        sender,
        recipient: null,
        messageType,
        timestamp: new Date(),
        fileUrl,
    });

    const messageData = await Message.findById(createdMessage._id)
        .populate("sender", "id email firstName lastName image color")
        .exec();

    await Channel.findByIdAndUpdate(channelId, {
        $push: { messages: createdMessage._id },
    });

    const channel = await Channel.findById(channelId).populate("members");
    const finalData = { ...messageData._doc, channelId: channel._id };

    if (channel && channel.members) {
        channel.members.forEach((member) => {
            const memberSocketId = userSocketMap.get(member._id.toString());
            if (memberSocketId) {
                io.to(memberSocketId).emit("receive-channel-message", finalData);
            }
        });

        if (channel.admin) {
            const adminSocketId = userSocketMap.get(channel.admin._id.toString());
            if (adminSocketId) {
                io.to(adminSocketId).emit("receive-channel-message", finalData);
            }
        }
    }
};

export default setupSocket;
