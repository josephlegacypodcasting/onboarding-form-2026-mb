import { Form } from "@/components/ui/form";
import { useVipRoundtableForm } from "@/hooks/useVipRoundtableForm";
import FormHeader from "../form/FormHeader";
import FormProgress from "../form/FormProgress";
import FormNavigation from "../form/FormNavigation";
import SuccessScreen from "../form/SuccessScreen";
import {
  VipStep1Contact,
  VipStep2Icp,
  VipStep3Offer,
  VipStep4Outbound,
  VipStep5Event,
  VipStep6Final,
} from "./VipSteps";

const TITLE = "VIP Tech Roundtable Onboarding";
const SUBTITLE =
  "Welcome aboard! This form gives us everything we need to build your outbound list, event landing page, and 90-day VIP dinner.";

const STEPS = [
  VipStep1Contact,
  VipStep2Icp,
  VipStep3Offer,
  VipStep4Outbound,
  VipStep5Event,
  VipStep6Final,
];

const VipRoundtableForm = () => {
  const {
    form,
    currentStep,
    totalSteps,
    isSubmitting,
    isSuccess,
    handleNext,
    handlePrevious,
    handleSubmit,
    handleReset,
    isLastStep,
  } = useVipRoundtableForm();

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <FormHeader title={TITLE} subtitle={SUBTITLE} />
          <SuccessScreen onReset={handleReset} />
        </div>
      </div>
    );
  }

  const CurrentStep = STEPS[currentStep - 1] ?? VipStep1Contact;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <FormHeader title={TITLE} subtitle={SUBTITLE} />
        <FormProgress currentStep={currentStep} totalSteps={totalSteps} />

        <Form {...form}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isLastStep) form.handleSubmit(handleSubmit)(e);
            }}
            onKeyDown={(e) => {
              // Prevent Enter from submitting / advancing the form
              if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
                e.preventDefault();
              }
            }}
          >
            <CurrentStep form={form} />

            <FormNavigation
              onPrevious={handlePrevious}
              onNext={isLastStep ? () => form.handleSubmit(handleSubmit)() : handleNext}
              showPrevious={currentStep > 1}
              showNext={true}
              isLoading={isSubmitting}
              nextDisabled={false}
              buttonText={isLastStep ? "Submit" : "Next"}
            />
          </form>
        </Form>
      </div>
    </div>
  );
};

export default VipRoundtableForm;
