"use client";

import { ChatContact } from "@/types/Chat";
import { SearchIcon } from "../icons/Icons";
import { ScrollableContents } from "../shared/ScrolContents";
import { Card } from "../shared/Card";
import Avatar from "../shared/Avatar";
import moment from "moment";

interface ChatListProps {
  contacts: ChatContact[];
  selectedContact: ChatContact | null;
  onSelectContact: (contact: ChatContact) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const ChatList = ({ contacts, selectedContact, onSelectContact, searchQuery, onSearchChange }: ChatListProps) => {
  const filteredContacts = contacts.filter(
    contact => contact.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div className="w-[414px] bg-[#34293d] flex flex-col h-full">
      <div className="p-4 border-b border-[#58406b]">
        <div className="relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-10 bg-[#3d3048] border border-[#58406b] px-4 text-sm text-white placeholder:text-white/60 focus:outline-none"
          />
          <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
        </div>
      </div>

      <ScrollableContents className="flex-1">
        {filteredContacts.length > 0 ? (
          filteredContacts.map((contact) => (
            <Card
              key={contact.userId}
              onClick={() => onSelectContact(contact)}
              className={`py-4 px-4 cursor-pointer border-b border-[#58406b] ${
                selectedContact?.userId === contact.userId ? "bg-[#3d3048]" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div
                    className={`absolute -left-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
                      contact.status === 'online' ? "bg-green-500" : contact.status === 'offline' ? "bg-[#9c94aa]" : "bg-[#ffb700]"
                    }`}
                  />
                  <Avatar 
                    size="sm" 
                    avatar={contact.avatar} 
                    showBorder={true}
                    borderClassName="border-2 border-[#58406b]"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-medium text-white">{contact.displayName}</h3>
                    <p className="text-xs text-white/60 truncate">{contact.lastMessage}</p>
                  </div>
                </div>
                <span className="text-xs text-white/60 whitespace-nowrap">{moment(contact.timestamp).fromNow()}</span>
              </div>
            </Card>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-white/60">
            <p>No contacts found</p>
          </div>
        )}
      </ScrollableContents>
    </div>
  );
};