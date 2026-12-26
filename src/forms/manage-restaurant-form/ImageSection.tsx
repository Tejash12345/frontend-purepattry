import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import FormSection from "./FormSection";

const ImageSection = () => {
  const { control, watch } = useFormContext();

  const existingImageUrl = watch("imageUrl");
  const imageFile = watch("imageFile");
  const [previewUrl, setPreviewUrl] = useState<string>();

  useEffect(() => {
    if (!(imageFile instanceof File)) {
      setPreviewUrl(undefined);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const shownImageUrl = previewUrl ?? existingImageUrl;

  return (
    <FormSection
      title="Photo"
      description="Shown in the search results and at the top of your page. A new photo replaces the old one."
    >
      <div className="max-w-md space-y-4">
        {shownImageUrl && (
          <img
            src={shownImageUrl}
            alt={previewUrl ? "The new photo" : "The current photo"}
            className="aspect-[16/9] w-full rounded-xl bg-secondary object-cover"
          />
        )}
        <FormField
          control={control}
          name="imageFile"
          render={({ field }) => (
            <FormItem>
              <FormLabel>JPG or PNG, up to 4 MB</FormLabel>
              <FormControl>
                <Input
                  className="py-0 pl-1 file:mr-3 file:h-9 file:rounded-md file:bg-secondary file:px-3 file:font-semibold leading-[2.6rem]"
                  type="file"
                  accept=".jpg, .jpeg, .png"
                  onChange={(event) => field.onChange(event.target.files?.[0])}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </FormSection>
  );
};

export default ImageSection;
