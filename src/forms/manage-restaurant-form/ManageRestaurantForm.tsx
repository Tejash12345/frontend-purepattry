import { Form } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import DetailsSection from "./DetailsSection";
import CuisinesSection from "./CuisinesSection";
import MenuSection from "./MenuSection";
import ImageSection from "./ImageSection";
import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import { Restaurant } from "@/types";

// Vercel rejects request bodies over 4.5 MB, so the API accepts images up to 4 MB.
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// Prices are stored in paise. Rounding clears float noise: 1.1 * 100 is
// 110.00000000000001, which Stripe rejects.
const toPaise = (rupees: number) => Math.round(rupees * 100).toString();

// An empty field would otherwise be read as 0.
const requiredNumber = (message: string) =>
  z
    .union([z.string(), z.number()], { required_error: message })
    .refine((value) => String(value).trim() !== "", message)
    .transform(Number)
    .refine((value) => !Number.isNaN(value), "Must be a number");

const photoSchema = z
  .instanceof(File, { message: "Add a photo of your restaurant or food" })
  .refine((file) => file.size <= MAX_IMAGE_BYTES, {
    message: "The photo must be 4 MB or smaller",
  });

const formSchema = z.object({
  restaurantName: z.string().trim().min(1, "Name is required"),
  city: z.string().trim().min(1, "City is required"),
  country: z.string().trim().min(1, "Country is required"),
  deliveryPrice: requiredNumber("Delivery price is required").pipe(
    z.number().min(0, "Must be 0 or more")
  ),
  estimatedDeliveryTime: requiredNumber("Delivery time is required").pipe(
    z.number().int("Must be whole minutes").min(1, "Must be 1 or more")
  ),
  cuisines: z.array(z.string()).nonempty({
    message: "Pick at least one cuisine",
  }),
  menuItems: z
    .array(
      z.object({
        _id: z.string().optional(),
        name: z.string().trim().min(1, "Name is required"),
        price: requiredNumber("Price is required").pipe(
          z.number().min(1, "Must be 1 or more")
        ),
      })
    )
    .min(1, "Add at least one dish"),
  imageUrl: z.string().optional(),
  imageFile: photoSchema.optional(),
});

// An existing restaurant already has a photo.
const newRestaurantSchema = formSchema.extend({ imageFile: photoSchema });

type RestaurantFormInput = z.input<typeof formSchema>;
type RestaurantFormData = z.output<typeof formSchema>;

type Props = {
  restaurant?: Restaurant;
  onSave: (restaurantFormData: FormData) => void;
  isLoading: boolean;
};

const ManageRestaurantForm = ({ onSave, isLoading, restaurant }: Props) => {
  const form = useForm<RestaurantFormInput, unknown, RestaurantFormData>({
    resolver: zodResolver(restaurant ? formSchema : newRestaurantSchema),
    defaultValues: restaurant
      ? {
          ...restaurant,
          deliveryPrice: restaurant.deliveryPrice / 100,
          menuItems: restaurant.menuItems.map((item) => ({
            ...item,
            price: item.price / 100,
          })),
        }
      : {
          restaurantName: "",
          city: "",
          country: "India",
          deliveryPrice: "",
          estimatedDeliveryTime: "",
          cuisines: [],
          menuItems: [{ name: "", price: "" }],
        },
  });
  const { isDirty } = form.formState;

  const onSubmit = (formDataJson: RestaurantFormData) => {
    const formData = new FormData();

    formData.append("restaurantName", formDataJson.restaurantName);
    formData.append("city", formDataJson.city);
    formData.append("country", formDataJson.country);

    formData.append("deliveryPrice", toPaise(formDataJson.deliveryPrice));
    formData.append(
      "estimatedDeliveryTime",
      formDataJson.estimatedDeliveryTime.toString()
    );
    formDataJson.cuisines.forEach((cuisine, index) => {
      formData.append(`cuisines[${index}]`, cuisine);
    });
    formDataJson.menuItems.forEach((menuItem, index) => {
      // Keep the item's id, so carts that already hold it can still check out.
      if (menuItem._id) {
        formData.append(`menuItems[${index}][_id]`, menuItem._id);
      }
      formData.append(`menuItems[${index}][name]`, menuItem.name);
      formData.append(`menuItems[${index}][price]`, toPaise(menuItem.price));
    });

    if (formDataJson.imageFile) {
      formData.append(`imageFile`, formDataJson.imageFile);
    }

    onSave(formData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <DetailsSection />
        <CuisinesSection />
        <MenuSection />
        <ImageSection />
        <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-4 border-t bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:mx-0 sm:px-0">
          {isDirty && restaurant && (
            <span className="text-sm text-muted-foreground">
              Unsaved changes
            </span>
          )}
          {isLoading ? (
            <LoadingButton className="min-w-36">Saving</LoadingButton>
          ) : (
            <Button type="submit" className="min-w-36">
              {restaurant ? "Save changes" : "Add restaurant"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
};

export default ManageRestaurantForm;
