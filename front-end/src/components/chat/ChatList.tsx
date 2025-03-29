"use client";

import { SearchIcon } from "../icons/Icons";
import { ScrollableContents } from "../shared/ScrolContents";
import { Card } from "../shared/Card";
import Avatar from "../shared/Avatar";
import moment from "moment";
import { ChatFriend } from "@/types/Chat";
import { useNotifications } from "@/store/NotificationStore";

interface ChatListProps {
  contacts: ChatFriend[];
  selectedContact: ChatFriend | null;
  onSelectContact: (contact: ChatFriend) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const ChatList = ({
  contacts,
  selectedContact,
  onSelectContact,
  searchQuery,
  onSearchChange,
}: ChatListProps) => {
  const filteredContacts = contacts.filter((contact) =>
    contact.username.includes(searchQuery.toLowerCase())
  );
  const { friendStatuses } = useNotifications();
  return (
    <div className="w-[414px] bg-background gap-6 flex flex-col h-full">
      <div className="relative">
        <div className="relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-16 bg-[#3d3048] bg-opacity-0 border-4 border-[#9792A2] pl-14 pr-8 text-sm text-white placeholder:text-white/60 focus:outline-none"
          />
          <SearchIcon
            color="white"
            className="absolute left-2 top-1/2 -translate-y-1/2  text-white/60"
          />
        </div>
      </div>

      <ScrollableContents className="flex-1 bg-wine ">
        {filteredContacts.length > 0 ? (
          filteredContacts.map((contact) => {
            const currentStatus = friendStatuses[contact?.username];

            return (
              <Card
                top
                key={contact?.username}
                onClick={() => onSelectContact(contact)}
                className={` px-4 cursor-pointer  ${
                  selectedContact?.username === contact?.username
                    ? "bg-wisteria"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative p-3">
                    <div
                      className={`absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4  ${
                        currentStatus === "online"
                          ? "bg-green"
                          : currentStatus === "inGame"
                          ? "bg-[#ffb700]"
                          : currentStatus === "inQueue"
                          ? "bg-[#ffb700]"
                          : "bg-[#9c94aa]"
                      }`}
                      title={
                        currentStatus === "online"
                          ? "Online"
                          : currentStatus === "inGame"
                          ? "In Game"
                          : currentStatus === "inQueue"
                          ? "In Queue"
                          : "Offline"
                      }
                    />
                    <Avatar
                      size="md"
                      avatar={contact.avatar}
                      showBorder={true}
                      borderClassName="border-2 border-[#58406b]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col">
                      <h3 className="text-sm font-medium text-white">
                        {contact.username}
                      </h3>
                      <p className="text-xs text-white/60 truncate">
                        {contact.last_message.content}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-white/60">
            <p>No contacts found</p>
          </div>
        )}
      </ScrollableContents>
    </div>
  );
};
