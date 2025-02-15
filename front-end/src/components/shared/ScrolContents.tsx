import type React from "react"

interface ScrollableContentsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  className?: string
}

export function ScrollableContents({ children, className = "", ...props }: ScrollableContentsProps) {
  return (
    <div
      className={`flex-1 overflow-y-auto  scrollbar-track-transparent ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

