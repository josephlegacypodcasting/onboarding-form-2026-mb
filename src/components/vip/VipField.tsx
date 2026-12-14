import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { VipRoundtableFormData } from "@/types/vipRoundtableForm";

export type VipForm = UseFormReturn<VipRoundtableFormData>;

// Only the plain-text fields; lists (attendees, uploads) have their own components.
type VipTextField = {
  [K in keyof VipRoundtableFormData]: VipRoundtableFormData[K] extends string | undefined ? K : never;
}[keyof VipRoundtableFormData];

interface VipFieldProps {
  form: VipForm;
  name: VipTextField;
  label: string;
  required?: boolean;
  description?: string;
  placeholder?: string;
  rows?: number; // renders a textarea when set
  type?: "text" | "email" | "tel" | "url" | "password";
}

const Req = () => <span className="text-destructive">*</span>;

const PasswordInput = (props: React.ComponentProps<typeof Input>) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        autoComplete="new-password"
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
};

const VipField = ({
  form,
  name,
  label,
  required = false,
  description,
  placeholder,
  rows,
  type = "text",
}: VipFieldProps) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>
          {label} {required && <Req />}
        </FormLabel>
        {description && <FormDescription>{description}</FormDescription>}
        <FormControl>
          {rows ? (
            <Textarea rows={rows} placeholder={placeholder} {...field} />
          ) : type === "password" ? (
            <PasswordInput placeholder={placeholder} {...field} />
          ) : (
            <Input type={type} placeholder={placeholder} {...field} />
          )}
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

export default VipField;
