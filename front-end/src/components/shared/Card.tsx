import * as React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  top?: boolean;
}
const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ top = false, className, ...props }, ref) => (
    <div ref={ref} className={`${top ? 'box-drop-shadow-bottom' : 'box-drop-shadow-top'} ${className}`} {...props} />
  )
);
Card.displayName = "Card";

export { Card };
