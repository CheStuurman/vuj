/*
 * Row of accepted payment-method marks shown at checkout so
 * customers can see which methods are supported at a glance.
 * Rendered as simple inline SVGs (best-effort brand marks).
 */

export default function PaymentMethodIcons() {
  return (
    <div
      aria-label="Accepted payment methods"
      className="flex flex-wrap items-center gap-2"
    >
      {/* VISA */}
      <svg
        viewBox="0 0 48 16"
        className="h-4 w-12"
        role="img"
        aria-label="Visa"
      >
        <text
          x="0"
          y="12.5"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontStyle="italic"
          fontSize="13"
          fill="#1A1F71"
        >
          VISA
        </text>
      </svg>

      {/* MASTERCARD */}
      <svg
        viewBox="0 0 40 24"
        className="h-5 w-9"
        role="img"
        aria-label="Mastercard"
      >
        <circle cx="15" cy="12" r="9" fill="#EB001B" />
        <circle cx="25" cy="12" r="9" fill="#F79E1B" />
        <path
          d="M20 4.61a9 9 0 0 0 0 14.78 9 9 0 0 0 0-14.78Z"
          fill="#FF5F00"
        />
      </svg>

      {/* AMERICAN EXPRESS */}
      <svg
        viewBox="0 0 36 24"
        className="h-5 w-9"
        role="img"
        aria-label="American Express"
      >
        <rect width="36" height="24" rx="3" fill="#2E77BC" />
        <text
          x="18"
          y="15"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontSize="7"
          fill="#ffffff"
        >
          AMERICAN
        </text>
        <text
          x="18"
          y="22"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontSize="7"
          fill="#ffffff"
        >
          EXPRESS
        </text>
      </svg>

      {/* GOOGLE PAY */}
      <svg
        viewBox="0 0 56 24"
        className="h-5 w-14"
        role="img"
        aria-label="Google Pay"
      >
        <rect
          width="56"
          height="24"
          rx="3"
          fill="#ffffff"
          stroke="#dadce0"
          strokeWidth="1"
        />
        <text
          x="28"
          y="17"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontSize="11"
          fill="#4285F4"
        >
          G Pay
        </text>
      </svg>

      {/* APPLE PAY */}
      <svg
        viewBox="0 0 56 24"
        className="h-5 w-14"
        role="img"
        aria-label="Apple Pay"
      >
        <rect
          width="56"
          height="24"
          rx="3"
          fill="#ffffff"
          stroke="#dadce0"
          strokeWidth="1"
        />
        <path
          d="M14.2 8.09c-.5.6-1.3 1.05-2.1.99-.1-.8.29-1.66.79-2.2.52-.6 1.38-1.05 2.1-1.1.1.8-.26 1.7-.79 2.31Zm.72 1.16c-1.16-.07-2.15.66-2.71.66-.55 0-1.42-.63-2.34-.61-1.2.02-2.31.7-2.93 1.78-1.25 2.17-.32 5.39.9 7.15.6.86 1.31 1.83 2.25 1.8.9-.04 1.24-.58 2.33-.58 1.08 0 1.4.58 2.34.56.97-.02 1.58-.88 2.17-1.75.68-.99.96-1.95.98-2-.02-.01-1.87-.72-1.89-2.85-.02-1.78 1.45-2.63 1.52-2.67-.83-1.22-2.12-1.35-2.62-1.49Z"
          fill="#000000"
        />
        <text
          x="32"
          y="17"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontSize="11"
          fill="#000000"
        >
          Pay
        </text>
      </svg>

      {/* INSTANT EFT (PayFast) */}
      <svg
        viewBox="0 0 48 24"
        className="h-5 w-12"
        role="img"
        aria-label="Instant EFT"
      >
        <rect
          width="48"
          height="24"
          rx="3"
          fill="#ffffff"
          stroke="#dadce0"
          strokeWidth="1"
        />
        <path
          d="M8 17h32M10 17v-6m5 6v-6m5 6v-6m5 6v-6m5 6v-6M8 11l16-6 16 6"
          stroke="#333333"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="38"
          y="20"
          textAnchor="end"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="bold"
          fontSize="7"
          fill="#333333"
        >
          EFT
        </text>
      </svg>
    </div>
  );
}
