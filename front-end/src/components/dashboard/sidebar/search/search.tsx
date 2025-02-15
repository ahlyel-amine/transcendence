import { SearchIcon } from '@/components/icons/Icons';
import React from 'react';

interface SearchProps {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  className?: string;
}

function SearchBar({ value, onChange, onFocus, className }: SearchProps) {
  return (
    <div className={`relative ${className}`}>
      <input
        type="text"
        placeholder="Search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        className="w-full max-w-xs pl-10 pr-4 py-2 outline-none bg-transparent border-2 border-background text-background placeholder-background"
      />
      <SearchIcon
        width={24}
        height={24}
        color="background"
        className="absolute left-2 top-1/2 transform -translate-y-1/2"
      />
    </div>
  );
}

export default SearchBar;