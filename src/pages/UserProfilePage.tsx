import { useGetMyUser, useUpdateMyUser } from "@/api/MyUserApi";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import UserProfileForm from "@/forms/user-profile-form/UserProfileForm";
import { usePageTitle } from "@/lib/usePageTitle";
import { WifiOff } from "lucide-react";

const UserProfilePage = () => {
  const { currentUser, isLoading: isGetLoading, refetch } = useGetMyUser();
  const { updateUser, isLoading: isUpdateLoading } = useUpdateMyUser();

  usePageTitle("Your profile");

  if (isGetLoading) {
    return (
      <Skeleton
        className="mx-auto h-[30rem] max-w-2xl rounded-xl"
        aria-busy="true"
        aria-label="Loading"
      />
    );
  }

  if (!currentUser) {
    return (
      <EmptyState
        icon={WifiOff}
        title="Unable to load your profile"
        description="Check your connection and try again."
      >
        <Button onClick={() => refetch()}>Try again</Button>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-xl border p-5 sm:p-8">
      <UserProfileForm
        currentUser={currentUser}
        onSave={updateUser}
        isLoading={isUpdateLoading}
      />
    </div>
  );
};

export default UserProfilePage;
