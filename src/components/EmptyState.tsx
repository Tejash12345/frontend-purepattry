import { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
};

const EmptyState = ({ icon: Icon, title, description, children }: Props) => {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 py-12 text-center">
      <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
        <Icon size={26} />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
      {children && (
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
