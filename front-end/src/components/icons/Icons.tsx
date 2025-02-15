import React from "react";

interface IconProps {
  height?: number;
  width?: number;
  color?: string;
  className?: string;
}

const CancelIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g filter="url(#filter0_d_372_216)">
        <path d="M0 0.5H2.57143V3.07143H0V0.5Z" fill={`var(--${color})`} />
        <path
          d="M5.14286 5.64286H2.57143V3.07143H5.14286V5.64286Z"
          fill={`var(--${color})`}
        />
        <path
          d="M7.71429 8.21429H5.14286V5.64286H7.71429V8.21429Z"
          fill={`var(--${color})`}
        />
        <path
          d="M10.2857 8.21429H7.71429V10.7857H5.14286V13.3571H2.57143V15.9286H0V18.5H2.57143V15.9286H5.14286V13.3571H7.71429V10.7857H10.2857V13.3571H12.8571V15.9286H15.4286V18.5H18V15.9286H15.4286V13.3571H12.8571V10.7857H10.2857V8.21429Z"
          fill={`var(--${color})`}
        />
        <path
          d="M12.8571 5.64286V8.21429H10.2857V5.64286H12.8571Z"
          fill={`var(--${color})`}
        />
        <path
          d="M15.4286 3.07143V5.64286H12.8571V3.07143H15.4286Z"
          fill={`var(--${color})`}
        />
        <path
          d="M15.4286 3.07143V0.5H18V3.07143H15.4286Z"
          fill={`var(--${color})`}
        />
      </g>
      <defs>
        <filter
          id="filter0_d_372_216"
          x="0"
          y="0.5"
          width="18"
          height="20"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_372_216"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_372_216"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  </div>
);

const ChatIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      height={height}
      width={width}
      viewBox="0 0 58 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0.5 0.5V57.5H6.2V6.2H51.8V40.4H11.9V46.1H6.2007V51.8H11.9007L11.9 46.1H57.5V0.5H0.5Z"
        fill={`var(--${color})`}
      />
      <path d="M11.9 14.75H46.1V20.45H11.9V14.75Z" fill={`var(--${color})`} />
      <path d="M34.7 26.15H11.9V31.85H34.7V26.15Z" fill={`var(--${color})`} />
    </svg>
  </div>
);

const CrossEyeIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 13H1V11H2V9H3V8H4V7H5V6H7V5H15V6H14V7H13V6H11V7H9V8H8V9H7V11H6V13H7V14H6V15H5V16H3V15H2V13Z"
        fill={`var(--${color})`}
      />
      <path d="M9 11H8V12H9V11Z" fill={`var(--${color})`} />
      <path d="M12 8H11V9H12V8Z" fill={`var(--${color})`} />
      <path
        d="M9 17H8V18H7V19H6V20H5V21H4V22H3V21H2V20H3V19H4V18H5V17H6V16H7V15H8V14H9V13H10V12H11V11H12V10H13V9H14V8H15V7H16V6H17V5H18V4H19V3H20V2H21V3H22V4H21V5H20V6H19V7H18V8H17V9H16V10H15V11H14V12H13V13H12V14H11V15H10V16H9V17Z"
        fill={`var(--${color})`}
      />
      <path d="M13 15H12V16H13V15Z" fill={`var(--${color})`} />
      <path d="M14 14H13V15H14V14Z" fill={`var(--${color})`} />
      <path d="M16 12H15V13H16V12Z" fill={`var(--${color})`} />
      <path d="M15 13H14V14H15V13Z" fill={`var(--${color})`} />
      <path
        d="M23 11V13H22V15H21V16H20V17H19V18H17V19H9V18H10V17H11V18H13V17H15V16H16V15H17V13H18V11H17V10H18V9H19V8H21V9H22V11H23Z"
        fill={`var(--${color})`}
      />
    </svg>
  </div>
);

const CupIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 66 59"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.4996 0V6.5L0.5 6.5V39L13.4996 39H19.9996L20 6.5L46.0004 6.5V39L52.5 39L65.4996 39L65.5004 6.5H52.5004V0H13.4996ZM58.9996 13V32.5H52.5004V13H58.9996ZM13.4996 32.5H7V13H13.4996V32.5Z"
        fill={`var(--${color})`}
      />
      <path
        d="M52.5 39L13.4996 39V45.5002H52.4996L52.5 39Z"
        fill={`var(--${color})`}
      />
      <path
        d="M29.7496 45.5003H36.2496V52H46.0004V58.5H20.0004V52H29.7496V45.5003Z"
        fill={`var(--${color})`}
      />
    </svg>
  </div>
);

const EyeIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16 11V13H15V14H14V15H13V16H11V15H10V14H9V13H8V11H10V10H11V8H13V9H14V10H15V11H16Z"
        fill={`var(--${color})`}
      />
      <path
        d="M22 11V9H21V8H20V7H19V6H17V5H7V6H5V7H4V8H3V9H2V11H1V13H2V15H3V16H4V17H5V18H7V19H17V18H19V17H20V16H21V15H22V13H23V11H22ZM18 13H17V15H16V16H15V17H13V18H11V17H9V16H8V15H7V13H6V11H7V9H8V8H9V7H11V6H13V7H15V8H16V9H17V11H18V13Z"
        fill={`var(--${color})`}
      />
    </svg>
  </div>
);

const GameIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 78 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M23.4 15.4286H31.2V23.1429H39V30.8571H31.2V38.5714H23.4V30.8571H15.6V23.1429H23.4V15.4286Z"
        fill={`var(--${color})`}
      />
      <path
        d="M46.8 15.4286H54.6V23.1429H46.8V15.4286Z"
        fill={`var(--${color})`}
      />
      <path
        d="M62.4 30.8571H54.6V38.5714H62.4V30.8571Z"
        fill={`var(--${color})`}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 0H78V54H0V0ZM70.2 46.2857V7.71429H7.8V46.2857H70.2Z"
        fill={`var(--${color})`}
      />
    </svg>
  </div>
);

const HomeIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      height={height}
      width={width}
      viewBox="0 0 62 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 0H27.5556V34.4444H0V0ZM6.88889 6.88889V27.5556H20.6667V6.88889H6.88889ZM34.4444 0H62V20.6667H34.4444V0ZM41.3333 6.88889V13.7778H55.1111V6.88889H41.3333ZM34.4444 27.5556H62V62H34.4444V27.5556ZM41.3333 34.4444V55.1111H55.1111V34.4444H41.3333ZM0 41.3333H27.5556V62H0V41.3333ZM6.88889 48.2222V55.1111H20.6667V48.2222H6.88889Z"
        fill={`var(--${color})`}
      />
    </svg>
  </div>
);

const SearchIcon: React.FC<IconProps> = ({
  height = 36,
  width = 36,
  color = "#282828",
  className = "",
}) => (
  <div className={className}>
    <svg
      height={height}
      width={width}
      viewBox="0 0 36 37"
      fill={`var(--${color})`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M7.2 0.5H21.6V4.1H7.2V0.5Z" />
      <path d="M3.6 7.7V4.1H7.2V7.7H3.6Z" />
      <path d="M3.6 22.1H0V7.7H3.6V22.1Z" />
      <path d="M7.2 25.7H3.6V22.1H7.2V25.7Z" />
      <path d="M21.6 25.7V29.3H7.2V25.7H21.6Z" />
      <path d="M25.2 22.1H21.6V25.7H25.2V29.3H28.8V32.9H32.4V36.5H36V32.9H32.4V29.3H28.8V25.7H25.2V22.1Z" />
      <path d="M25.2 7.7H28.8V22.1H25.2V7.7Z" />
      <path d="M25.2 7.7V4.1H21.6V7.7H25.2Z" />
    </svg>
  </div>
);

const SelectedIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
}) => (
  <svg
    height={height}
    width={width}
    viewBox={`0 0 200 90`}
    fill={`var(--${color})`}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 2C6.48 2 2 6.48 2 12c0 1.85.63 3.55 1.69 4.93L2 22l5.07-1.69C8.45 21.37 10.15 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm-1 14h-2v-2h2v2zm0-4h-2V7h2v5zm4 4h-2v-2h2v2zm0-4h-2V7h2v5z" />
  </svg>
);

const NotificationIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height={height}
      width={width}
      viewBox="0 0 24 24"
    >
      <path
        className={className}
        d="M14 4V2h-4v2H5v2h14V4zm5 12H5v-4H3v6h5v4h2v-4h4v2h-4v2h6v-4h5v-6h-2V6h-2v8h2zM5 6v8h2V6z"
      />
    </svg>
  </div>
);

export {
  CancelIcon,
  ChatIcon,
  CrossEyeIcon,
  CupIcon,
  EyeIcon,
  GameIcon,
  HomeIcon,
  SearchIcon,
  SelectedIcon,
  NotificationIcon,
};
