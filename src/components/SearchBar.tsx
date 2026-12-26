import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem } from "./ui/form";
import { Search, X } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useEffect } from "react";

const formSchema = z.object({
  searchQuery: z.string({
    required_error: "Restaurant name is required",
  }),
});

export type SearchForm = z.infer<typeof formSchema>;

type Props = {
  onSubmit: (formData: SearchForm) => void;
  placeHolder: string;
  onReset?: () => void;
  searchQuery?: string;
  required?: boolean;
  suggestions?: string[];
};

const SearchBar = ({
  onSubmit,
  onReset,
  placeHolder,
  searchQuery = "",
  required,
  suggestions,
}: Props) => {
  const form = useForm<SearchForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      searchQuery,
    },
  });

  useEffect(() => {
    form.reset({ searchQuery });
  }, [form, searchQuery]);

  const handleReset = () => {
    form.reset({
      searchQuery: "",
    });

    if (onReset) {
      onReset();
    }
  };

  return (
    <Form {...form}>
      <form
        role="search"
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex items-center gap-1 rounded-full border border-input bg-background p-1.5 pl-4 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary"
      >
        <Search size={20} className="shrink-0 text-primary" />
        <FormField
          control={form.control}
          name="searchQuery"
          render={({ field }) => (
            <FormItem className="min-w-0 flex-1">
              <FormControl>
                <Input
                  {...field}
                  required={required}
                  // A space alone is not a search.
                  pattern={required ? ".*\\S.*" : undefined}
                  aria-label={placeHolder}
                  enterKeyHint="search"
                  autoComplete="off"
                  list={suggestions && "search-suggestions"}
                  className="border-none px-2 focus-visible:ring-0"
                  placeholder={placeHolder}
                />
              </FormControl>
            </FormItem>
          )}
        />
        {suggestions && (
          <datalist id="search-suggestions">
            {suggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        )}
        {form.watch("searchQuery") && (
          <Button
            onClick={handleReset}
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 rounded-full"
            aria-label="Clear search"
          >
            <X size={18} />
          </Button>
        )}
        <Button type="submit" className="shrink-0 rounded-full">
          Search
        </Button>
      </form>
    </Form>
  );
};

export default SearchBar;
