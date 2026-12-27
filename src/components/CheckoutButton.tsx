import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "./ui/button";
import LoadingButton from "./LoadingButton";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import UserProfileForm, {
  UserFormData,
} from "@/forms/user-profile-form/UserProfileForm";
import { useGetMyUser, useUpdateMyUser } from "@/api/MyUserApi";
import { useLogin } from "@/auth/useLogin";

type Props = {
  onCheckout: (userFormData: UserFormData) => void;
  disabled: boolean;
  isLoading: boolean;
};

const CheckoutButton = ({ onCheckout, disabled, isLoading }: Props) => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth0();
  const login = useLogin();

  const {
    currentUser,
    isError: isGetUserError,
    refetch: refetchUser,
  } = useGetMyUser();
  const { updateUser } = useUpdateMyUser({ silent: true });

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <Button onClick={login} className="w-full">
        Log in to check out
      </Button>
    );
  }

  if (isGetUserError && !currentUser) {
    return (
      <Button onClick={() => refetchUser()} variant="outline" className="w-full">
        Unable to load your profile. Try again
      </Button>
    );
  }

  if (isAuthLoading || !currentUser) {
    return <LoadingButton className="w-full" />;
  }

  const hasAddress = !!currentUser.addressLine1;

  const handleCheckout = (userFormData: UserFormData) => {
    if (!hasAddress) {
      updateUser(userFormData);
    }
    onCheckout(userFormData);
  };

  return (
    // The key closes the dialog when the last dish leaves the cart.
    <Dialog key={String(disabled)}>
      <DialogTrigger asChild>
        <Button disabled={disabled} className="w-full">
          Go to checkout
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          // With the address already filled in, a focused field would only bring up the
          // keyboard and cover the form.
          if (hasAddress) {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }
        }}
        onPointerDownOutside={(event) => {
          // Closing a notice must not close the form and lose a typed address.
          if ((event.target as Element).closest("[data-sonner-toast]")) {
            event.preventDefault();
          }
        }}
      >
        <DialogTitle className="sr-only">Confirm delivery details</DialogTitle>
        <UserProfileForm
          currentUser={currentUser}
          onSave={handleCheckout}
          isLoading={isLoading}
          title="Confirm delivery details"
          description={
            hasAddress
              ? "Where should we bring your food? A change here is for this order only."
              : "Where should we bring your food? We will save this address to your profile for next time."
          }
          buttonText="Continue to payment"
        />
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutButton;
