import { useEffect } from "react";

const DEFAULT_TITLE = document.title;

export const usePageTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} | PurePattry` : DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
};
