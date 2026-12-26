import { cn } from "@/lib/utils";
import { useState } from "react";

type Props = {
  src: string;
  // The widest it is shown, in CSS pixels.
  width: number;
  className?: string;
};

// Owners upload photos of up to 4 MB, so ask Cloudinary for a smaller, modern copy.
const resized = (src: string, width: number) =>
  /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src)
    ? src.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width * 2}/`)
    : src;

// The restaurant's name is always next to the photo, so the photo itself has no text.
const RestaurantImage = ({ src, width, className }: Props) => {
  const [failedSrcs, setFailedSrcs] = useState<string[]>([]);
  const source = [resized(src, width), src].find(
    (candidate) => !failedSrcs.includes(candidate)
  );

  return (
    <div className={cn("overflow-hidden bg-secondary", className)}>
      {source && (
        <img
          key={source}
          src={source}
          alt=""
          loading="lazy"
          onError={() => setFailedSrcs((failed) => [...failed, source])}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
};

export default RestaurantImage;
