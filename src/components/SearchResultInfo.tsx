import { plural } from "@/lib/utils";
import { Link } from "react-router-dom";

type Props = {
  total: number;
  city: string;
};

const SearchResultInfo = ({ total, city }: Props) => {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3">
      <div role="status" className="min-w-0">
        <h1 className="break-words text-xl font-bold tracking-tight md:text-2xl">
          {plural(total, "restaurant")} in {city}
        </h1>
      </div>
      <Link
        to="/"
        className="flex h-11 items-center rounded-md text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Change city
      </Link>
    </div>
  );
};

export default SearchResultInfo;
