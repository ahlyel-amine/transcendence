import React from "react";
import { useRef, useEffect, type ReactNode } from "react";

interface InfiniteScrollProps {
  items: any[];
  renderItem: (item: any, index: number) => ReactNode;
  onLoadMore: () => void;
  hasMore: boolean;
  isReversed?: boolean;
  className?: string;
}

const InfiniteScroll: React.FC<InfiniteScrollProps> = ({
  items,
  renderItem,
  onLoadMore,
  hasMore,
  isReversed = false,
  className = "",
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const lastItemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const options = {
      root: scrollRef.current,
      rootMargin: "0px",
      threshold: 0.1,
    };
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        onLoadMore();
      }
    }, options);

    if (lastItemRef.current) {
      observer.current.observe(lastItemRef.current);
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, [hasMore, onLoadMore, items]);

  useEffect(() => {
    if (isReversed && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [items, isReversed]);

  const renderItemWrapper = (item: any, index: number): ReactNode => {
    const renderedItem = renderItem(item, index);
    if (Array.isArray(renderedItem)) {
      return renderedItem.map((child, childIndex) => (
        <React.Fragment key={`${item.id}-${index}-${childIndex}`}>{child}</React.Fragment>
      ));
    }
    return renderedItem;
  };

  const content = items.map((item, index) => (
    <div
      key={`${item.id}-${index}`}
      ref={index === (isReversed ? 0 : items.length - 1) ? lastItemRef : null}
    >
      {renderItemWrapper(item, index)}
    </div>
  ));

  return (
    <div
      ref={scrollRef}
      className={`overflow-y-auto scrollbar-thin scrollbar-thumb-Thunder scrollbar-track-transparent ${
        isReversed ? "flex flex-col-reverse" : ""
      } ${className}`}
      style={{ maxHeight: "100%" }}
    >
      {isReversed ? content.reverse() : content}
    </div>
  );
};

export default InfiniteScroll;