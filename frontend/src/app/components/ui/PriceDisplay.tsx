import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/pricing";

type PriceDisplayProps = {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  size?: "card" | "detail";
  className?: string;
};

const PriceDisplay = ({
  price,
  originalPrice,
  discountPercent = 0,
  size = "card",
  className,
}: PriceDisplayProps) => {
  const amountClass = size === "detail" ? "text-2xl sm:text-[32px]" : "text-xl xl:text-2xl";
  const badgeClass = size === "detail" ? "text-[10px] sm:text-xs" : "text-[10px] xl:text-xs";
  const hasDiscount = discountPercent > 0 && originalPrice !== undefined;

  return (
    <div
      className={cn(
        "flex items-center",
        size === "detail" ? "space-x-2.5 sm:space-x-3" : "space-x-[5px] xl:space-x-2.5",
        className,
      )}
    >
      <span className={cn("font-bold text-black", amountClass)}>{formatMoney(price)}</span>
      {hasDiscount && (
        <>
          <span className={cn("font-bold text-black/40 line-through", amountClass)}>
            {formatMoney(originalPrice)}
          </span>
          <span
            className={cn(
              "font-medium py-1.5 px-3.5 rounded-full bg-discount-background text-discount",
              badgeClass,
            )}
          >
            {`-${discountPercent}%`}
          </span>
        </>
      )}
    </div>
  );
};

export default PriceDisplay;
