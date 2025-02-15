"use client";

import { useFakeProfiles } from "@/store/Fake/Profile";
import UserProfile from "@/types/UserProfile";
import { useState, useEffect } from "react";
import SearchBar from "./search";
import { SearchResults } from "./SearchResult";

interface SearchContainerProps {
  onSelectUser: (user: UserProfile) => void;
}

 function SearchContainer({ onSelectUser }: SearchContainerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
  const [displayedUsers, setDisplayedUsers] = useState<UserProfile[]>([]);
  const [page, setPage] = useState(1);

  const { listAllProfiles } = useFakeProfiles();

  const USERS_PER_PAGE = 10;

  useEffect(() => {
    let mounted = true;

    const fetchAndFilterUsers = async () => {
      try {
        const { profiles } = await listAllProfiles();
        const filtered = profiles.filter((user: UserProfile) =>
          user.display_name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (mounted) {
          setFilteredUsers(filtered);
          setDisplayedUsers(filtered.slice(0, USERS_PER_PAGE));
          setPage(1);
        }
      } catch (error) {
        console.error("Error fetching profiles:", error);
        if (mounted) {
          setFilteredUsers([]);
          setDisplayedUsers([]);
        }
      }
    };

    if (searchTerm !== "") {
      fetchAndFilterUsers();
    } else {
      if (mounted) {
        setFilteredUsers([]);
        setDisplayedUsers([]);
      }
    }

    return () => {
      mounted = false;
    };
  }, [searchTerm, listAllProfiles]);

  const handleInputChange = (value: string) => {
    setSearchTerm(value); 
    setIsOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm(""); 
    setIsOpen(false);
    setFilteredUsers([]);
    setDisplayedUsers([]);
  };

  const handleSelectUser = (user: UserProfile) => {
    onSelectUser(user);
    clearSearch();

  };
  
  const loadMore = () => {
    const nextPage = page + 1;
    const nextUsers = filteredUsers.slice(0, nextPage * USERS_PER_PAGE);
    setDisplayedUsers(nextUsers);
    setPage(nextPage);
  };

  return (
    <div className="relative">
      <SearchBar
        value={searchTerm}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        className="mb-2"
      />
      {isOpen && (
        <SearchResults
          results={displayedUsers}
          onSelectUser={handleSelectUser}
          onLoadMore={loadMore}
          hasMore={displayedUsers.length < filteredUsers.length}
        />
      )}
    </div>
  );
}
export default SearchContainer 