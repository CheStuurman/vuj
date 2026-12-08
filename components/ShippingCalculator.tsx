"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "../context/CartContext";
import { formatZAR } from "../lib/format";
import {
  getShippingOptions,
  estimateParcelWeight,
  ShippingOption,
  ShippingZone,
} from "../lib/services/shipping";

interface Props {
  onChange?: (option: ShippingOption | null) => void;

  /**
   * Controlled zone (optional). When provided the parent owns
   * the Local / International toggle — e.g. the checkout page
   * switches to international automatically when the delivery
   * country is not South Africa.
   */
  zone?: ShippingZone;
  onZoneChange?: (zone: ShippingZone) => void;
}

/*
 * Shipping estimate calculator with a Local / International
 * toggle. Local uses The Courier Guy, international uses DHL.
 * The cheapest option is tagged "BEST" and pre-selected; the
 * selected option is reported back via onChange.
 */
export default function ShippingCalculator({
  onChange,
  zone: controlledZone,
  onZoneChange,
}: Props) {
  const { cart } = useCart();

  const [internalZone, setInternalZone] =
    useState<ShippingZone>("local");
  const [selectedId, setSelectedId] = useState<string | null>(
    null
  );

  const zone = controlledZone ?? internalZone;

  const { weightKg, itemCount } = estimateParcelWeight(cart);

  const options = getShippingOptions(zone, weightKg);

  const effectiveSelected =
    options.find((option) => option.id === selectedId) ??
    options.find((option) => option.isBest) ??
    null;

  /*
   * Only report the selection upwards when it actually
   * changes (id or price), not on every render.
   */
  const selectedKey = effectiveSelected
    ? `${effectiveSelected.id}|${effectiveSelected.price}`
    : "";

  const lastSentRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastSentRef.current !== selectedKey) {
      lastSentRef.current = selectedKey;
      onChange?.(effectiveSelected);
    }
  }, [selectedKey, onChange, effectiveSelected]);

  function handleZoneChange(nextZone: ShippingZone) {
    setSelectedId(null);

    if (onZoneChange) {
      onZoneChange(nextZone);
      return;
    }

    setInternalZone(nextZone);
  }

  if (itemCount === 0) {
    return (
      <div>
        <h2 className="mb-3 text-[13px]">
          Shipping
        </h2>

        <p className="text-[13px] text-neutral-500">
          Add items to your bag to estimate shipping.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-3 text-[13px]">
        Shipping
      </h2>

      {/* ZONE TOGGLE */}
      <div className="mb-3 flex gap-2">
        {(["local", "international"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => handleZoneChange(value)}
            className={`
              border
              rounded-md
              px-5
              py-2
              text-[13px]
              
              
              transition

              ${
                zone === value
                  ? "border-black bg-white text-black"
                  : "border-neutral-300 text-black hover:border-black"
              }
            `}
          >
            {value === "local" ? "Local" : "International"}
          </button>
        ))}
      </div>

      {/* ESTIMATED WEIGHT */}
      <p className="mb-3 text-[13px] text-neutral-500">
        Estimated parcel weight: {weightKg.toFixed(1)} kg
      </p>

      {/* SHIPPING OPTIONS */}
      <div className="space-y-2">
        {options.map((option) => {
          const selected = effectiveSelected?.id === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedId(option.id)}
              className={`
                flex
                w-full
                items-center
                justify-between
                border
                rounded-md
                px-4
                py-2.5
                text-left
                transition

                ${
                  selected
                    ? "border-black bg-white text-black"
                    : "border-neutral-300 text-black hover:border-black"
                }
              `}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`
                      text-[13px]
                      
                      
                      text-neutral-500
                    `}
                  >
                    {option.carrier}
                  </span>

                  {option.isBest && (
                    <span
                      className={`
                        border
                        rounded
                        px-1.5
                        py-0.5
                        text-[13px]
                        
                        

                        border-black text-black
                      `}
                    >
                      Best
                    </span>
                  )}
                </div>

                <div className="mt-1 text-[13px]">
                  {option.service}
                </div>

                <div
                  className={`
                    mt-0.5
                    text-[13px]
                    text-neutral-500
                  `}
                >
                  Estimated delivery: {option.etaDays[0]}–{option.etaDays[1]} business days
                </div>
              </div>

              <span className="text-[13px] font-medium">
                {formatZAR(option.price)}
              </span>
            </button>
          );
        })}
      </div>

      {zone === "international" ? (
        <p className="mt-2.5 text-[13px] text-neutral-400">
          Duties &amp; import taxes are not included and may be
          payable by the recipient.
        </p>
      ) : (
        <p className="mt-2.5 text-[13px] text-neutral-400">
          Estimates based on standard Courier Guy rates. Final
          cost is confirmed when your order is dispatched.
        </p>
      )}
    </div>
  );
}
