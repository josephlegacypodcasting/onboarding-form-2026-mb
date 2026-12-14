import logoMarketBetter from "@/assets/logo-market-better.webp";

interface FormHeaderProps {
  title?: string;
  subtitle?: string;
}

const FormHeader = ({
  title = "Client Onboarding Form",
  subtitle = "Thanks for joining us! Please fill out the form to help us make your onboarding as productive as possible.",
}: FormHeaderProps) => {
  return (
    <div className="mb-8 text-center">
      <div className="flex justify-center mb-6">
        <img
          src={logoMarketBetter}
          alt="Market Better"
          className="w-1/2 max-w-[200px] h-auto"
        />
      </div>
      <h1 className="text-2xl font-medium text-foreground mb-2">
        {title}
      </h1>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">
        {subtitle}
      </p>
    </div>
  );
};

export default FormHeader;
