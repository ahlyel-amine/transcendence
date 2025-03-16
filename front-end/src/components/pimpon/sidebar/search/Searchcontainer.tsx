"use client";

import { useState, useEffect, useCallback, useRef } from "react"; // Add useRef
import SearchBar from "./search";
import { SearchResults } from "./SearchResult";
import UserProfile from "@/types/UserProfile";
import { useProfile } from "@/store/profileStore";

interface SearchContainerProps {
  onSelectUser: (user: UserProfile) => void;
}

function SearchContainer({ onSelectUser }: SearchContainerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
  const [displayedUsers, setDisplayedUsers] = useState<UserProfile[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { searchProfile } = useProfile();

  const USERS_PER_PAGE = 10;

  // Ref for the search container to detect clicks outside
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Memoize the search function to avoid unnecessary re-renders
  const memoizedSearchProfile = useCallback(
    async (term: string) => {
      if (term.length < 3) {
        setFilteredUsers([]);
        setDisplayedUsers([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const { success, profiles, error } = await searchProfile(term);

        if (success) {
          setFilteredUsers(profiles);
          setDisplayedUsers(profiles.slice(0, USERS_PER_PAGE));
          setPage(1);
        } else {
          setError(error || "Failed to fetch profiles. Please try again.");
          setFilteredUsers([]);
          setDisplayedUsers([]);
        }
      } catch (error) {
        console.error("Error fetching profiles:", error);
        setError("Failed to fetch profiles. Please try again.");
        setFilteredUsers([]);
        setDisplayedUsers([]);
      } finally {
        setLoading(false);
      }
    },
    [searchProfile]
  );

  // Trigger search when searchTerm changes
  useEffect(() => {
    let mounted = true;

    if (mounted) {
      memoizedSearchProfile(searchTerm);
    }

    return () => {
      mounted = false;
    };
  }, [searchTerm, memoizedSearchProfile]);

  // Handle clicks outside the search container
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        // Close the dropdown and clear the input
        setIsOpen(false);
        setSearchTerm("");
        setFilteredUsers([]);
        setDisplayedUsers([]);
      }
    };

    // Attach the event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup the event listener
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (value: string) => {
    setSearchTerm(value);
    setIsOpen(value.length >= 3);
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
    <div className="relative" ref={searchContainerRef}>
      <SearchBar
        value={searchTerm}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(searchTerm.length >= 3)}
        className="mb-2"
      />
      {isOpen && (
        <SearchResults
          results={displayedUsers}
          onSelectUser={handleSelectUser}
          onLoadMore={loadMore}
          hasMore={displayedUsers.length < filteredUsers.length}
          loading={loading}
          error={error}
          searchTerm={searchTerm}
          noResults={filteredUsers.length === 0 && searchTerm.length >= 3}
        />
      )}
    </div>
  );
}

export default SearchContainer;