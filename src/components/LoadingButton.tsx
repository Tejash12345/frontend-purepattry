import { Loader2 } from "lucide-react";
import { Button, ButtonProps } from "./ui/button";

const LoadingButton = ({ children = "Loading", ...props }: ButtonProps) => {
  return (
    <Button {...props} disabled>
      <Loader2 className="h-4 w-4 animate-spin" />
      {children}
    </Button>
  );
};

export default LoadingButton;
