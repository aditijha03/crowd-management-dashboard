export default function KloudspotLogo({ className = '', showText = true }) {
  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M16 3C10.477 3 6 7.477 6 13C6 20.5 16 29 16 29C16 29 26 20.5 26 13C26 7.477 21.523 3 16 3Z"
          fill="white"
        />
        <path
          d="M11.5 14.5C12.7 11.7 15.6 10.2 18.6 10.7"
          stroke="#0D4645"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M13.5 16.5C14.3 14.7 16.2 13.7 18.2 14.1"
          stroke="#0D4645"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="16.2" cy="17.2" r="1.4" fill="#0D4645" />
      </svg>
      {showText && (
        <span className="text-[19px] font-semibold tracking-tight text-white">
          kloudspot
        </span>
      )}
    </div>
  );
}
