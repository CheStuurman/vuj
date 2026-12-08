/*
 * Magnifier used by the header's search control. The drawing is the one
 * kwameadusei.com uses — a 24-unit viewBox, an 8.41-radius circle at
 * (10, 9.93) and a 6.11-long handle, both stroked at 1.25 with round caps
 * — so the icon reads the same weight as theirs beside the bag.
 */
export default function SearchIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="10"
        cy="9.93"
        r="8.41"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M16.29 16.22l6.12 6.11"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
