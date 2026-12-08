/*
 * Best-effort South African postal code -> province lookup.
 *
 * SA postal codes are assigned by post office / town and don't map
 * perfectly to provinces, so this uses the common approximate numeric
 * ranges. It is intended as a convenience autofill — values remain
 * editable and can be refined per town if needed.
 */

const SA_PROVINCE_RANGES: {
  province: string;
  ranges: [number, number][];
}[] = [
  { province: "Gauteng", ranges: [[0, 199], [1400, 2199]] },
  { province: "North West", ranges: [[200, 299], [2500, 2899]] },
  { province: "Limpopo", ranges: [[300, 899]] },
  { province: "Mpumalanga", ranges: [[900, 1399]] },
  { province: "KwaZulu-Natal", ranges: [[3000, 4999]] },
  { province: "Eastern Cape", ranges: [[5000, 6999]] },
  { province: "Western Cape", ranges: [[7000, 8299]] },
  { province: "Northern Cape", ranges: [[8300, 8899]] },
  { province: "Free State", ranges: [[9300, 9999]] },
];

/**
 * Return the likely province for a South African postal code, or null if
 * it can't be determined (non-SA format or an ambiguous/unknown range).
 */
export function detectProvinceFromPostal(code: string): string | null {
  const digits = code.replace(/\D/g, "");

  if (digits.length !== 4) {
    return null;
  }

  const numeric = Number(digits);

  if (!Number.isFinite(numeric)) {
    return null;
  }

  for (const { province, ranges } of SA_PROVINCE_RANGES) {
    const inRange = ranges.some(
      ([low, high]) => numeric >= low && numeric <= high
    );

    if (inRange) {
      return province;
    }
  }

  return null;
}
