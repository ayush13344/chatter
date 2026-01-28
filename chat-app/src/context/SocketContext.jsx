import { useAppStore } from "@/store";
import { io } from "socket.io-client";
import { HOST } from "../../utils/constants";

import { createContext, useContext, useEffect, useRef } from "react";

const SocketContext = createContext(null);

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const socket = useRef(null);
  const { userInfo } = useAppStore();
  

  useEffect(() => {
    console.log("🔹 userInfo in SocketProvider:", userInfo);
    if (userInfo) {
      socket.current = io(HOST, {
        withCredentials: true,
        query: { userId: userInfo.id },
      });

      socket.current.on("connect", () => {
        console.log("Connected to server");
      });

      return () => {
        socket.current?.disconnect();
      };
    }
  }, [userInfo]);

  useEffect(() => {
    if (!socket.current) return; // ✅ Prevent undefined access

    const handleReceiveMessage = (message) => {
      const {
        selectedChatData,
        selectedChatType,
        addMessage,
        addContactsInDMContacts,
      } = useAppStore.getState();

      if (
        selectedChatType !== undefined &&
        (selectedChatData.id === message.sender.id ||
          selectedChatData.id === message.recipient.id)
      ) {
        console.log("Message Received", message);
        addMessage(message);
      }

      addContactsInDMContacts(message);
    };

    const handleReceiveChannelMessage = (message) => {
      const {
        selectedChatData,
        selectedChatType,
        addMessage,
        addChannelInChannelList,
      } = useAppStore.getState();

      if (selectedChatType !== undefined && selectedChatData._id === message.channelId) {
        addMessage(message);
      }
      addChannelInChannelList(message);
    };

    socket.current.on("recieveMessage", handleReceiveMessage);
    socket.current.on("recieve-channel-message", handleReceiveChannelMessage);

    return () => {
      socket.current.off("recieveMessage", handleReceiveMessage);
      socket.current.off("recieve-channel-message", handleReceiveChannelMessage);
    };
  }, [userInfo]); // ✅ Dependencies to prevent unnecessary re-renders

  return <SocketContext.Provider value={socket.current}>{children}</SocketContext.Provider>;
};
