import { useAppStore } from "@/store";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ContactsContainer from "./components/contacts-container";
import EmptyChatContainer from "./components/empty-chat-container";
import ChatContainer from "./components/chat-container";

const Chat=()=>{
    const {  isUploading,
        isDownloading,
        fileUploadProgress,
        fileDownloadProgress}=useAppStore();
const {userInfo,selectedChatType}=useAppStore();
const navigate=useNavigate();

useEffect(()=>{
    if(!userInfo.profileSetup){
        toast("Please setup profile to continue");
        navigate("/profile");
    }
},[userInfo,navigate]);


return <div className="flex h-[100vh] text-white overflow-hidden">
    {
        isUploading &&( <div className="h-[100vh] fixed top-0 p-10 left-0 bg-black/80 flex items-center justify flex-col gap-5 backdrop-blur-lg">
            <h5 className="text-5xl animate-pulse">Uploading File</h5>
            {fileDownloadProgress}%
        </div>
    )}
     {
        isDownloading &&( <div className="h-[100vh] fixed top-0 p-10 left-0 bg-black/80 flex items-center justify flex-col gap-5 backdrop-blur-lg">
            <h5 className="text-5xl animate-pulse">Downloading File</h5>
            {fileUploadProgress}%
        </div>
    )}

    <ContactsContainer />
   {
    selectedChatType===undefined ?(
        <EmptyChatContainer/>):(<ChatContainer/>
        )
   }
  
</div>
};

export default Chat;