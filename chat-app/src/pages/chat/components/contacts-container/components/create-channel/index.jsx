import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import Lottie from "react-lottie";
import { animationDefaultOptions, getColor } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { useAppStore } from "@/store";
import { CREATE_CHANNEL_ROUTE, GET_ALL_CONTACTS_ROUTES, HOST } from "../../../../../../../utils/constants";
import { Button } from "@/components/ui/button";
import MultipleSelector from "@/components/ui/multipleselect";

const CreateChannel = () => {
    const { addChannel } = useAppStore();
    const [newChannelModal, setNewChannelModal] = useState(false);
    const [allContacts, setAllContacts] = useState([]);
    const [selectedContacts, setSelectedContacts] = useState([]);
    const [channelName, setChannelName] = useState("");
    const [searchContacts, setSearchContacts] = useState([]); // ✅ Fixed variable name

    useEffect(() => {
        const getData = async () => {
            try {
                const response = await apiClient.get(GET_ALL_CONTACTS_ROUTES, {
                    withCredentials: true,
                });
                setAllContacts(response.data.contacts);
            } catch (error) {
                console.error("Failed to fetch contacts:", error);
            }
        };
        getData();
    }, []);

    const createChannel = async () => {
        try {
            if (channelName.length > 0 && selectedContacts.length > 0) {
                const response = await apiClient.post(
                    CREATE_CHANNEL_ROUTE,
                    {
                        name: channelName,
                        members: selectedContacts.map((contact) => contact.value),
                    },
                    { withCredentials: true }
                );
                if (response.status === 201) {
                    setChannelName("");
                    setSelectedContacts([]);
                    setNewChannelModal(false);
                    addChannel(response.data.channel);
                }
            }
        } catch (error) {
            console.log("Error creating channel:", error);
        }
    };

    const selectNewContact = (contact) => {
        if (!selectedContacts.find((c) => c.value === contact._id)) {
            setSelectedContacts([...selectedContacts, { value: contact._id, label: contact.email }]);
        }
    };

    return (
        <>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <FaPlus 
                            className="text-neutral-400 font-light text-opacity-90 text-start hover:text-neutral-100 cursor-pointer transition-all duration-300"
                            onClick={() => setNewChannelModal(true)}
                        />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className="bg-[#1c1b1e] border-none mb-2 p-3 text-white">Create New Channel</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>

            <Dialog open={newChannelModal} onOpenChange={setNewChannelModal}>
                <DialogContent className="bg-[#181920] border-none text-white w-[400px] h-[400px] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Please Fill up the details for new channel</DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    
                    <div>
                        <Input 
                            placeholder="Channel Name" 
                            className="rounded-lg p-6 bg-[#2c2e3b] border-none"
                            onChange={(e) => setChannelName(e.target.value)} 
                            value={channelName} 
                        />
                    </div>
                    
                    <div>
                        <MultipleSelector 
                            className="rounded-lg bg-[#2c2e3b] border-none text-white"
                            defaultOptions={allContacts} 
                            placeholder="Search contacts" 
                            value={selectedContacts}
                            onChange={setSelectedContacts}
                            emptyIndicator={
                                <p className="text-center text-lg leading-10 text-gray-600">
                                    No results found
                                </p>
                            } 
                        />
                    </div>
                    
                    <div>
                        <Button 
                            className="w-full bg-purple-700 hover:bg-purple-900 transition-all duration-300" 
                            onClick={createChannel} 
                        >
                            Create Channel
                        </Button>
                    </div>

                    {searchContacts.length > 0 && (
                        <ScrollArea className="flex flex-col gap-5">
                            {searchContacts.map((contact) => (
                                <div 
                                    key={contact._id} 
                                    className="flex gap-3 items-center cursor-pointer" 
                                    onClick={() => selectNewContact(contact)}
                                >
                                    <div className="w-12 h-12 relative">
                                        <Avatar className="h-12 w-12 text-lg rounded-full overflow-hidden">
                                            {contact.image ? (
                                                <AvatarImage 
                                                    src={`${HOST}/${contact.image}`} 
                                                    alt="profile" 
                                                    className="object-cover w-full h-full bg-black rounded-full" 
                                                />
                                            ) : (
                                                <div className={`uppercase h-12 w-12 text-lg flex items-center justify-center rounded-full ${getColor(contact.color)}`}>
                                                    {contact.firstName ? contact.firstName[0] : contact?.email[0]}
                                                </div>
                                            )}
                                        </Avatar>
                                    </div>
                                    <div className="flex flex-col">
                                        <span>
                                            {contact.firstName && contact.lastName 
                                                ? `${contact.firstName} ${contact.lastName}` 
                                                : contact.email}
                                        </span>
                                        <span className="text-xs">{contact.email}</span>
                                    </div>
                                </div>
                            ))}
                        </ScrollArea>
                    )}

                    {searchContacts.length === 0 && (
                        <div className="flex-1 md:flex flex-col justify-center items-center duration-1000 transition-all">
                            <Lottie 
                                isClickToPauseDisabled={true} 
                                height={100} 
                                width={100} 
                                options={animationDefaultOptions} 
                            />
                            <div className="text-opacity-80 text-white flex flex-col gap-5 items-center mt-5 lg:text-2xl transition-all duration-300 text-center">
                                <h3 className="poppins-medium">
                                    <span className="text-purple-500">!</span> Search new
                                    <span className="text-purple-500"> Contacts</span>
                                </h3>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
};

export default CreateChannel;
