import InfiniteScroll from "@/components/shared/InfiniteScroll";
import { ScrollableContents } from "@/components/shared/ScrolContents";
import UserProfile from "@/types/UserProfile";

interface SearchResultsProps {
  results: UserProfile[];
  onSelectUser: (user: UserProfile) => void;
  onLoadMore: () => void;
  hasMore: boolean;
}

export function SearchResults({
  results,
  onSelectUser,
  onLoadMore,
  hasMore,
}: SearchResultsProps) {
  return (
    <div
      className="absolute z-10 w-full mt-2 bg-[#58406b] border-2 border-[#3d3048] shadow-lg"
      style={{ maxHeight: "240px" }}
      aria-label="Search Results"
    >
      <ScrollableContents className="max-h-[240px]">
        <InfiniteScroll
          items={results}
          hasMore={hasMore}
          onLoadMore={onLoadMore}
          className="pixelated-scrollbar overflow-auto"
          renderItem={(user: UserProfile) => (
            <div
              key={user.user}
              className="flex items-center gap-3 p-3 hover:bg-[#3d3048] cursor-pointer border-b border-[#3d3048] last:border-b-0"
              onClick={() => onSelectUser(user)}
              role="button"
              aria-label={`Select user ${user.display_name}`}
            >
              <img
                src={user.avatar || "/placeholder.svg"}
                alt={user.display_name}
                className="w-8 h-8 border-2 border-[#3d3048] pixelated"
              />
              <div className="flex flex-col">
                <span className="font-pixel text-sm text-[#ffffff]">
                  {user.display_name}
                </span>
                <span className="font-pixel text-xs text-[#9c94aa]">
                  Lvl {user.level} | {user.rank}
                </span>
              </div>
            </div>
          )}
        />
      </ScrollableContents>
    </div>
  );
}