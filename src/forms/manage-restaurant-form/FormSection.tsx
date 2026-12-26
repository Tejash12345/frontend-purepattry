type Props = {
  title: string;
  description: string;
  children: React.ReactNode;
};

const FormSection = ({ title, description, children }: Props) => {
  return (
    <section className="grid gap-5 border-b py-8 first:pt-0 md:grid-cols-[1fr_2fr] md:gap-10">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
};

export default FormSection;
