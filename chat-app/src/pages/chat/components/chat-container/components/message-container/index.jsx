import { apiClient } from "@/lib/api-client";
import { useAppStore } from "@/store";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { MdFolderZip } from "react-icons/md";
import { MdArrowDownward } from 'react-icons/md';
import { GET_ALL_MESSAGES_ROUTES, GET_CHANNEL_MESSAGES, HOST } from "../../../../../../../utils/constants";
import { IoCloseSharp } from "react-icons/io5";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


const MessageContainer = () => {
    const scrollRef = useRef();
    const { selectedChatType, selectedChatData, userInfo, selectedChatMessages, setSelectedChatMessages,setFileDownloadProgress,setIsDownloading } = useAppStore();
    const [showImage, setShowImage] = useState(false);
    const [ImageURL, setImageURL] = useState(null);

    useEffect(() => {
        if (!selectedChatData || !selectedChatData._id || !selectedChatType) {
            console.log("Chat data or type is missing, skipping fetch.");
            return;
        }
    
        const fetchMessages = async () => {
            try {
                console.log("Fetching messages for:", selectedChatData._id, "Chat Type:", selectedChatType);
    
                let response;
                if (selectedChatType === "contact") {
                    response = await apiClient.post(
                        {GET_ALL_MESSAGES_ROUTES}, 
                        { id: selectedChatData._id }, 
                        { withCredentials: true }
                    );
                } else if (selectedChatType === "channel") {
                    response = await apiClient.get(
                        `${GET_CHANNEL_MESSAGES}/${selectedChatData._id}`, 
                        { withCredentials: true }
                    );
                }
    
                console.log("API Response:", response?.data);
    
                setSelectedChatMessages(response?.data?.messages || []);
            } catch (error) {
                console.error("Error fetching messages:", error);
            }
        };
    
        fetchMessages();
    }, [selectedChatData, selectedChatType,setSelectedChatMessages]); // Removed unnecessary `setSelectedChatMessages`
    
    

    useEffect(() => {

    console.log("Selected Chat Messages:", selectedChatMessages);
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [selectedChatMessages]);
    const checkIfImage = (filePath) => {
        return /\.(jpg|jpeg|png|gif)$/i.test(filePath);  
    };
    
    const renderMessages = () => {
        console.log("Rendering messages:", selectedChatMessages);
        if (!selectedChatMessages || !Array.isArray(selectedChatMessages)) {
            return <p className="text-gray-500 text-center">No messages yet.</p>;
        }
    
        let lastDate = null;
        return selectedChatMessages.map((message, index) => {
            const messageDate = moment(message.timestamp).format("YYYY-MM-DD");
            const showDate = messageDate;
            return (
                <div key={index}>
                    {showDate && (
                        <div className="text-center text-gray-500 my-2">
                            {moment(message.timestamp).format("LL")}
                        </div>
                    )}
                    {selectedChatType === "contact" && renderDmMessage(message)}
                    {selectedChatType === "channel" && renderChannelMessage(message)}
                </div>
            );
        });
    };
    
    const downloadFile = async (url) => {
        setIsDownloading(true);
        setFileDownloadProgress(0);
        const response = await apiClient.get(`${HOST}/${url}`, { responseType: "blob" ,
    onDownloadProgress:(progressEvent)=>{
        const {loaded,total}=progressEvent;
        const percentCompleted=Math.round((loaded*100)/total);
        setFileDownloadProgress(percentCompleted);
    }
    });
        const urlBlob = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = urlBlob;
        link.setAttribute("download", url.split("/").pop());
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(urlBlob);
        setIsDownloading(false);
        setFileDownloadProgress(0);
    };

    const renderDmMessage = (message) => {
        const isSender = selectedChatData?._id && message.sender === selectedChatData._id;
    
        return (
            <div className={`${isSender ? "text-left" : "text-right"}`}>
                {/* Text Message */}
                {message.messageType === "text" && (
                    <div
                        className={`${
                            isSender
                                ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50"
                                : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"
                        } border inline-block p-4 rounded my-1 max-w-[50%] break-words`}
                    >
                        {message.content}
                    </div>
                )}
    
                {/* File Message */}
                {message.messageType === "file" && message.fileUrl && (
                    <div
                        className={`${
                            isSender
                                ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50"
                                : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"
                        } border inline-block p-4 rounded my-1 max-w-[50%] break-words`}
                    >
                        {checkIfImage(message.fileUrl) ? (
                            <div
                                className="cursor-pointer"
                                onClick={() => {
                                    setShowImage(true);
                                    setImageURL(message.fileUrl);
                                }}
                            >
                                <img src={`${HOST}/${message.fileUrl}`} height={300} width={300} alt="Uploaded File" />
                            </div>
                        ) : (
                            <div className="flex items-center justify-center gap-4">
                                <span className="text-white/8- text-3xl bg-black/20 rounded-full">
                                    <MdFolderZip />
                                </span>
                                <span>{message.fileUrl?.split("/").pop() || "Unknown File"}</span>
                                <span
                                    className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300"
                                    onClick={() => downloadFile(message.fileUrl)}
                                >
                                    <MdArrowRoundDown />
                                </span>
                            </div>
                        )}
                    </div>
                )}
    
                {/* Timestamp */}
                <div className="text-xs text-gray-600">
                    {message.timestamp ? moment(message.timestamp).format("LT") : "Unknown Time"}
                </div>
            </div>
        );
    };
    

     const renderChannelMessage=(message)=>{
        return (
            <div className={`mt-5  ${message.sender._id !==userInfo.id ? "text-left" : "text-right"}`}>
                {message.messageType === "text" && (
                <div className={`${message.sender._id === userInfo.id ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50 " :
                    "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20 "
                    } border inline-block p-4 rounded my-1 max-w-[50%] break-words ml-9`}>
                    {message.content}
                </div>
            )} 
            {
                 message.messageType === "file" && <div className={`${message.sender._id !== userInfo.id ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50 " :
                    "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20 "
                    } border inline-block p-4 rounded my-1 max-w-[50%] break-words`}>
                    {checkIfImage(message.fileUrl) ?
                     <div className="cursor-pointer" onClick={()=>{
                        setShowImage(true);
                        setImageURL(message.fileUrl);
                     }}>
                        <img src={`${HOST}/${message.fileUrl}`} height={300} width={300} /></div> :
                        <div className="flex items-center justify-center gap-4">
                            <span className="text-white/8- text-3xl bg-black/20 rounded-full">
                                <MdFolderZip />
                            </span>
                            <span>{message.fileUrl.split("/").pop()}</span>
                            <span className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300"
                                onClick={() => downloadFile(message.fileUrl)}><MdArrowDownward /></span>
                        </div>}
                </div>
            }
            {
                message.sender._id !==userInfo.id ? <div className="flex items-center justify-start gap-3">
                     <Avatar className="h-8 w-8  rounded-full overflow-hidden">
                    
                                  {message.sender.image && (
                                    <AvatarImage src={`${HOST}/${message.sender.image}`} alt="profile" className="object-cover w-full h-full bg-black" />
                                  )}  (
                                    <AvatarFallback className={`uppercase h-8 w-8 text-lg  flex items-center justify-center rounded-full ${getColor(message.sender.color)}`}>
                                    {message.sender.firtsName ?  message.sender.firstName.split("").shift() : message.sender.email.split("").shift()}
                                    </AvatarFallback>
                                  )
                                </Avatar>
                                <span className="text-sm text-white/60 ">{`${message.sender.firstName} ${message.sender.lastName}`}</span>
                                <span className="text-xs text-white/64">{moment(message.timestamp).format("LT")}</span>
                </div> : (
                    <div className="text-xs text-white/60 mt-1">
                        {moment(message.timestamp).format("LT")}
                    </div>
                )
     }
            </div>
        )
     }   
    return (
        <div className="flex-1 overflow-y-auto scrollbar-hidden p-4 px-4 md:w-[65vw] lg:w-[70vw] xl:w[80vw]">
            {renderMessages()}
            <div ref={scrollRef}>
                {
                    showImage && <div className="fixed z-[1000] top-0 left-0 h-[100vh] w-[100wh] flex items-center justify-center backgound-blur-lg">
                        <div>
                            <img src={`${HOST}/${ImageURL}`} className="h-[80vh] w-full bg-cover"/>
                        </div>
                        <div className="flex gap-5 fixed top-0 mt-5">
                            <button className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300"
                            onClick={()=>downloadFile(ImageURL)}>
                                <MdArrowDownward />
                            </button>

                            <button className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300"
                            onClick={()=>{setShowImage(false)
                            setImageURL(null)
                            }}>
                                <IoCloseSharp />
                            </button>7
                        </div>
                    </div>
                }
            </div>
        </div>
    );
}

export default MessageContainer;