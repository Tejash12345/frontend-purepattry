type Props = {
  names: string[];
};

const MissingConfig = ({ names }: Props) => {
  return (
    <div className="container mx-auto py-10 space-y-4">
      <h1 className="text-3xl font-bold tracking-tight text-orange-500">
        PurePattry.com is not configured
      </h1>
      <p>
        Set these environment variables for the frontend, then build it again:
      </p>
      <ul className="list-disc pl-6 font-mono">
        {names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
};

export default MissingConfig;
