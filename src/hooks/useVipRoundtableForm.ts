import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { submitFormPayload } from "@/hooks/useOnboardingForm";
import {
  vipRoundtableSchema,
  vipDefaultValues,
  VIP_FORM_TYPE,
  VIP_STEP_FIELDS,
  VIP_TOTAL_STEPS,
  toVipPayload,
  type VipRoundtableFormData,
} from "@/types/vipRoundtableForm";

export const useVipRoundtableForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const form = useForm<VipRoundtableFormData>({
    resolver: zodResolver(vipRoundtableSchema),
    defaultValues: vipDefaultValues,
    mode: "onChange",
  });

  const handleNext = useCallback(async () => {
    const fields = VIP_STEP_FIELDS[currentStep] ?? [];
    const isValid = fields.length === 0 || (await form.trigger(fields));
    if (isValid && currentStep < VIP_TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentStep, form]);

  const handlePrevious = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentStep]);

  const handleSubmit = useCallback(
    async (data: VipRoundtableFormData) => {
      setIsSubmitting(true);
      try {
        await submitFormPayload({
          ...toVipPayload(data),
          form_type: VIP_FORM_TYPE,
          submitted_at: new Date().toISOString(),
          app_origin:
            typeof window !== "undefined" ? window.location.origin : undefined,
        });
        setIsSuccess(true);
        toast({
          title: "Success!",
          description: "Your onboarding form has been submitted successfully.",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (error) {
        console.error("Submission error:", error);
        toast({
          title: "Error",
          description:
            error instanceof Error
              ? error.message
              : "Failed to submit form. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [toast]
  );

  const handleReset = useCallback(() => {
    form.reset(vipDefaultValues);
    setCurrentStep(1);
    setIsSuccess(false);
  }, [form]);

  return {
    form,
    currentStep,
    totalSteps: VIP_TOTAL_STEPS,
    isSubmitting,
    isSuccess,
    handleNext,
    handlePrevious,
    handleSubmit,
    handleReset,
    isLastStep: currentStep === VIP_TOTAL_STEPS,
  };
};
