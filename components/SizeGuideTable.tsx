/*
 * The size chart, in one place.
 *
 * It is shown on /sizing and inside the product page's Size Guide drawer,
 * which slides in from the right. Keeping the table here means the two can
 * never disagree about a measurement.
 */
const SIZE_CHART = [
  { size: "XS", fit: "6", chest: "81–84", waist: "63–66", hips: "89–92" },
  { size: "S", fit: "8", chest: "85–88", waist: "67–70", hips: "93–96" },
  { size: "M", fit: "10", chest: "89–92", waist: "71–74", hips: "97–100" },
  { size: "L", fit: "12", chest: "93–96", waist: "75–78", hips: "101–104" },
  { size: "XL", fit: "14", chest: "97–100", waist: "79–82", hips: "105–108" },
  { size: "XXL", fit: "16", chest: "101–104", waist: "83–86", hips: "109–112" },
];

export const SIZE_GUIDE_NOTE =
  "Measurements are in centimetres and refer to body size. If you are between sizes, we recommend sizing up for a relaxed fit.";

export default function SizeGuideTable() {
  return (
    <>
      <p className="mb-6 text-[13px] leading-6 text-gray-600">
        {SIZE_GUIDE_NOTE}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-black/20 text-[13px]">
              <th className="pb-3 pr-4 font-normal">Size</th>
              <th className="pb-3 pr-4 font-normal">Fit</th>
              <th className="pb-3 pr-4 font-normal">Chest</th>
              <th className="pb-3 pr-4 font-normal">Waist</th>
              <th className="pb-3 font-normal">Hips</th>
            </tr>
          </thead>

          <tbody>
            {SIZE_CHART.map((row) => (
              <tr
                key={row.size}
                className="border-b border-black/10 text-[13px]"
              >
                <td className="py-4 pr-4">{row.size}</td>
                <td className="py-4 pr-4">{row.fit}</td>
                <td className="py-4 pr-4">{row.chest}</td>
                <td className="py-4 pr-4">{row.waist}</td>
                <td className="py-4">{row.hips}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
