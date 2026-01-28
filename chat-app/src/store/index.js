import { create } from "zustand";
import { createAuthSLice } from "./slice/auth-slice";
import { createChatSlice } from "./slice/chat-slice";

export const useAppStore=create()((...a)=>({
    ...createAuthSLice(...a),
    ...createChatSlice(...a),
}));