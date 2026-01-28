import { useAppStore } from "@/store";
import { Avatar, AvatarImage } from "./ui/avatar";
import { HOST } from "../../utils/constants";
import { getColor } from "@/lib/utils";

const ContactList = ({ contacts, isChannel = false }) => {
    const { selectedChatData, setSelectedChatData, setSelectedChatType, setSelectedChatMessages } = useAppStore();

    const handleClick = (contact) => {
        setSelectedChatType(isChannel ? "channel" : "contact"); // ✅ Fix: Set correct type
        setSelectedChatData(contact);

        if (selectedChatData?.id !== contact._id) {
            setSelectedChatMessages([]);
        }
    };

    return (
        <div className="mt-5">
            {contacts.map((contact) => (
                <div 
                    key={contact._id} 
                    className={`pl-10 py-2 transition-all duration-300 cursor-pointer ${
                        selectedChatData?.id === contact._id 
                            ? "bg-[#8417ff] hover:bg-[#8417ff]" 
                            : "hover:bg-[#f1f1f111]"
                    }`}
                    onClick={() => handleClick(contact)}
                >
                    <div className="flex gap-5 items-center justify-start text-neutral-300">
                        {!isChannel && (
                            <Avatar className="h-10 w-10 text-lg rounded-full overflow-hidden">
                                {contact.image ? (
                                    <AvatarImage
                                        src={`${HOST}/${contact.image}`}
                                        alt="profile"
                                        className="object-cover w-full h-full bg-black"
                                    />
                                ) : (
                                    <div className={`${getColor(contact.color)} uppercase h-full w-full flex items-center justify-center`}>
                                        {contact.firstName ? contact.firstName[0] : contact?.email[0]}
                                    </div>
                                )}
                            </Avatar>
                        )}
                        {isChannel && <div className="bg-[#ffffff22] h-10 w-10 flex items-center rounded-full">#</div>}
                        
                        <span>
                            {isChannel ? contact.name : contact.firstName ? `${contact.firstName} ${contact.lastName}` : contact.email}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ContactList;
