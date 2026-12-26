import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

type Props = {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
};

const PaginationSelector = ({ page, pages, onPageChange }: Props) => {
  if (pages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-center gap-4 pt-4"
    >
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={20} />
      </Button>
      <span className="text-sm font-semibold tabular-nums">
        Page {page} of {pages}
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight size={20} />
      </Button>
    </nav>
  );
};

export default PaginationSelector;
