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

const ActiveIndicator: React.FC = () => (
  <svg
    width="200"
    height="90"
    viewBox="0 0 200 90"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className=" inset-0 w-full h-full absolute  z-50 flex justify-center items-center"
  >
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 49 0)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 39 10)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 29 20)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 29 40)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 29 60)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 49 20)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 49 40)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 39 50)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 49 60)"
      fill="#F26434"
    />
    <rect
      width="10"
      height="10"
      transform="matrix(-1 0 0 1 49 80)"
      fill="#F26434"
    />
    <rect x="49" width="151" height="90" fill="#F26434" />
  </svg>
);

const AcceptIcon: React.FC<IconProps> = ({
  height = 24,
  width = 24,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 22 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g filter="url(#filter0_d_314_735)">
        <path d="M19.25 0H22V2.66667H19.25V0Z" fill={`var(--${color})`} />
        <path
          d="M16.5 5.33333V2.66667H19.25V5.33333H16.5Z"
          fill={`var(--${color})`}
        />
        <path d="M13.75 8V5.33333H16.5V8H13.75Z" fill={`var(--${color})`} />
        <path d="M11 10.6667H13.75V8H11V10.6667Z" fill={`var(--${color})`} />
        <path
          d="M8.25 13.3333H11V10.6667H8.25V13.3333Z"
          fill={`var(--${color})`}
        />
        <path d="M5.5 13.3333V16H8.25V13.3333H5.5Z" fill={`var(--${color})`} />
        <path
          d="M2.75 10.6667H5.5V13.3333H2.75V10.6667Z"
          fill={`var(--${color})`}
        />
        <path d="M2.75 10.6667H0V8H2.75V10.6667Z" fill={`var(--${color})`} />
      </g>
      <defs>
        <filter
          id="filter0_d_314_735"
          x="0"
          y="0"
          width="22"
          height="18"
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
            result="effect1_dropShadow_314_735"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_314_735"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  </div>
);

const CancelFriendIcon: React.FC<IconProps> = ({
  height = 44,
  width = 46,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 44 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g filter="url(#filter0_d_0_1)">
        <path
          d="M32.3634 5H21.9998V8.39991H18.5458V18.5999H22.0003L21.9998 8.39991L32.3634 8.4V5Z"
          fill={`var(--${color})`}
        />
        <path
          d="M32.3634 18.6L22.0003 18.5999L21.9998 22H32.3634V18.6Z"
          fill={`var(--${color})`}
        />
        <path
          d="M32.3634 8.4L35.8183 8.39991V18.5999L32.3634 18.6V8.4Z"
          fill={`var(--${color})`}
        />
        <path
          d="M13.3635 28.7998H16.8181V25.4H37.5452V28.8L16.8181 28.7998V35.6H37.5455L37.5452 28.8L41 28.7998V38.9998L13.3635 39V28.7998Z"
          fill={`var(--${color})`}
        />
        <path
          d="M6.45452 15.2H9.90903V18.6H13.3635V22H9.90903V25.4H6.45452V22H3V18.6H6.45452V15.2Z"
          fill={`var(--${color})`}
        />
      </g>
      <g filter="url(#filter1_d_0_1)">
        <path
          d="M4.75716 0.92334H0.923828V4.75667H4.75716V0.92334Z"
          fill={`var(--${color})`}
        />
        <path
          d="M4.75716 4.75667L8.59017 4.75668V8.58334H12.4172V12.4167H16.2505V16.25H20.0838L20.0838 20.0833H23.9171V23.9167L27.7505 23.9167V27.75H31.5838V31.5833H35.4171V35.41H39.2435V39.2433H35.4102V35.4167H31.5838V31.5833H27.7505L27.7505 27.75H23.9171V23.9167H20.0838V20.0833H16.2505V16.25H12.4171L12.4172 12.4167H8.58382V8.59001H4.75684L4.75716 4.75667Z"
          fill={`var(--${color})`}
        />
        <path
          d="M43.0771 39.2433L39.2435 39.2433L39.2438 43.0767H43.0771V39.2433Z"
          fill={`var(--${color})`}
        />
      </g>
      <defs>
        <filter
          id="filter0_d_0_1"
          x="3"
          y="5"
          width="38"
          height="36"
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
            result="effect1_dropShadow_0_1"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_0_1"
            result="shape"
          />
        </filter>
        <filter
          id="filter1_d_0_1"
          x="0.923828"
          y="0.92334"
          width="42.1533"
          height="44.1533"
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
            result="effect1_dropShadow_0_1"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_0_1"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  </div>
);

const AddFriendIcon: React.FC<IconProps> = ({
  height = 36,
  width = 38,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 38 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g filter="url(#filter0_d_329_180)">
        <path
          d="M29.3634 0H18.9998V3.39991H15.5458V13.5999H19.0003L18.9998 3.39991L29.3634 3.4V0Z"
          fill={`var(--${color})`}
        />
        <path
          d="M29.3634 13.6L19.0003 13.5999L18.9998 17H29.3634V13.6Z"
          fill={`var(--${color})`}
        />
        <path
          d="M29.3634 3.4L32.8183 3.39991V13.5999L29.3634 13.6V3.4Z"
          fill={`var(--${color})`}
        />
        <path
          d="M10.3635 23.7998H13.8181V20.4H34.5452V23.8L13.8181 23.7998V30.6H34.5455L34.5452 23.8L38 23.7998V33.9998L10.3635 34V23.7998Z"
          fill={`var(--${color})`}
        />
        <path
          d="M3.45452 10.2H6.90903V13.6H10.3635V17H6.90903V20.4H3.45452V17H0V13.6H3.45452V10.2Z"
          fill={`var(--${color})`}
        />
      </g>
      <defs>
        <filter
          id="filter0_d_329_180"
          x="0"
          y="0"
          width="38"
          height="36"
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
            result="effect1_dropShadow_329_180"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_329_180"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  </div>
);

const BlockIcon: React.FC<IconProps> = ({
  height = 37,
  width = 35,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 35 37"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g filter="url(#filter0_d_342_233)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M26.8333 0H7.66667V3.83333L3.83333 3.83333L3.83333 7.66667H0V26.8333H3.83333L3.83333 30.6667H7.66667V34.5H26.8333V30.6667H30.6667V26.8333H34.5V7.66667H30.6667V3.83333L26.8333 3.83333V0ZM26.8333 3.83333L26.8333 7.66667H30.6667V26.8333L26.8333 26.8333L26.8333 30.6667H7.66667V26.8333L3.83333 26.8333V7.66667H7.66667V3.83333H26.8333Z"
          fill={`var(--${color})`}
        />
        <path
          d="M30.6667 3.83333L26.8333 3.83333L26.8333 7.66667L23 7.66667V11.5L19.1667 11.5V15.3333H15.3333V19.1667L11.5 19.1667V23H7.66667V26.8333L3.83333 26.8333L3.83333 30.6667H7.66667V26.8333H11.5L11.5 23H15.3333V19.1667H19.1667V15.3333H23V11.5H26.8333V7.66667H30.6667V3.83333Z"
          fill={`var(--${color})`}
        />
      </g>
      <defs>
        <filter
          id="filter0_d_342_233"
          x="0"
          y="0"
          width="34.5"
          height="36.5"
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
            result="effect1_dropShadow_342_233"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_342_233"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  </div>
);

const UnblockIcon: React.FC<IconProps> = ({
  height = 45,
  width = 43,
  color = "background",
  className = "",
}) => (
  <div className={className}>
    <svg
      width={width}
      height={height}
      viewBox="0 0 43 45"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g filter="url(#filter0_d_0_1)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M30.8333 4H11.6667V7.83333L7.83333 7.83333L7.83333 11.6667H4V30.8333H7.83333L7.83333 34.6667H11.6667V38.5H30.8333V34.6667H34.6667V30.8333H38.5V11.6667H34.6667V7.83333L30.8333 7.83333V4ZM30.8333 7.83333L30.8333 11.6667H34.6667V30.8333L30.8333 30.8333L30.8333 34.6667H11.6667V30.8333L7.83333 30.8333V11.6667H11.6667V7.83333H30.8333Z"
          fill={`var(--${color})`}
        />
        <path
          d="M34.6667 7.83333L30.8333 7.83333L30.8333 11.6667L27 11.6667V15.5L23.1667 15.5V19.3333H19.3333V23.1667L15.5 23.1667V27H11.6667V30.8333L7.83333 30.8333L7.83333 34.6667H11.6667V30.8333H15.5L15.5 27H19.3333V23.1667H23.1667V19.3333H27V15.5H30.8333V11.6667H34.6667V7.83333Z"
          fill={`var(--${color})`}
        />
      </g>
      <g filter="url(#filter1_d_0_1)">
        <path d="M3.83333 0H0V3.83333H3.83333V0Z" fill={`var(--${color})`} />
        <path
          d="M3.83333 3.83333L7.66634 3.83334V7.66H11.4933V11.4933H15.3267V15.3267H19.16L19.16 19.16H22.9933V22.9933L26.8267 22.9933V26.8267H30.66V30.66H34.4933V34.4866H38.3197V38.32H34.4863V34.4933H30.66V30.66H26.8267L26.8267 26.8267H22.9933V22.9933H19.16V19.16H15.3267V15.3267H11.4933L11.4933 11.4933H7.65999V7.66667H3.83301L3.83333 3.83333Z"
          fill={`var(--${color})`}
        />
        <path
          d="M42.1533 38.32L38.3197 38.32L38.32 42.1533H42.1533V38.32Z"
          fill={`var(--${color})`}
        />
      </g>
      <defs>
        <filter
          id="filter0_d_0_1"
          x="4"
          y="4"
          width="34.5"
          height="36.5"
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
            result="effect1_dropShadow_0_1"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_0_1"
            result="shape"
          />
        </filter>
        <filter
          id="filter1_d_0_1"
          x="0"
          y="0"
          width="42.1533"
          height="44.1533"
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
            result="effect1_dropShadow_0_1"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_0_1"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  </div>
);

const UploadIcon: React.FC<IconProps> = ({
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
        d="M5 10H4V8H5V7H6V6H7V5H8V4H9V3H10V2H11V1H13V2H14V3H15V4H16V5H17V6H18V7H19V8H20V10H19V11H17V10H16V9H15V8H14V17H10V8H9V9H8V10H7V11H5V10Z"
        fill={`var(--${color})`}
      />
      <path d="M22 20H2V23H22V20Z" fill={`var(--${color})`} />
    </svg>
  </div>
);



const PendingIcon : React.FC<IconProps> = ({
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
      <path d="M22 13H20V14H22V13Z" fill={`var(--${color})`}/>
      <path d="M23 11H22V13H23V11Z" fill={`var(--${color})`}/>
      <path d="M22 10H20V11H22V10Z" fill={`var(--${color})`}/>
      <path d="M20 11H19V13H20V11Z" fill={`var(--${color})`}/>
      <path d="M19 19H17V20H19V19Z" fill={`var(--${color})`}/>
      <path d="M20 17H19V19H20V17Z" fill={`var(--${color})`}/>
      <path d="M19 16H17V17H19V16Z" fill={`var(--${color})`}/>
      <path d="M17 17H16V19H17V17Z" fill={`var(--${color})`}/>
      <path d="M11 20H10V22H11V20Z" fill={`var(--${color})`}/>
      <path d="M13 22H11V23H13V22Z" fill={`var(--${color})`}/>
      <path d="M14 20H13V22H14V20Z" fill={`var(--${color})`}/>
      <path d="M13 19H11V20H13V19Z" fill={`var(--${color})`}/>
      <path d="M7 19H5V20H7V19Z" fill={`var(--${color})`}/>
      <path d="M14 2H13V4H14V2Z" fill={`var(--${color})`}/>
      <path d="M13 4H11V5H13V4Z" fill={`var(--${color})`}/>
      <path d="M13 1H11V2H13V1Z" fill={`var(--${color})`}/>
      <path d="M11 2H10V4H11V2Z" fill={`var(--${color})`}/>
      <path d="M8 17H7V19H8V17Z" fill={`var(--${color})`}/>
      <path d="M8 5H7V7H8V5Z" fill={`var(--${color})`}/>
      <path d="M7 7H5V8H7V7Z" fill={`var(--${color})`}/>
      <path d="M7 16H5V17H7V16Z" fill={`var(--${color})`}/>
      <path d="M7 4H5V5H7V4Z" fill={`var(--${color})`}/>
      <path d="M5 17H4V19H5V17Z" fill={`var(--${color})`}/>
      <path d="M5 11H4V13H5V11Z" fill={`var(--${color})`}/>
      <path d="M5 5H4V7H5V5Z" fill={`var(--${color})`}/>
      <path d="M4 10H2V11H4V10Z" fill={`var(--${color})`}/>
      <path d="M4 13H2V14H4V13Z" fill={`var(--${color})`}/>
      <path d="M2 11H1V13H2V11Z" fill={`var(--${color})`}/>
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
  ActiveIndicator,
  AcceptIcon,
  CancelFriendIcon,
  AddFriendIcon,
  BlockIcon,
  UnblockIcon,
  UploadIcon,
  PendingIcon
};
