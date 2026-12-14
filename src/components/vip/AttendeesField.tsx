import { useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { VipForm } from "./VipField";

const MAX_ATTENDEES = 10;

// Repeatable name + email rows for the people attending the dinner.
const AttendeesField = ({ form }: { form: VipForm }) => {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "dinner_attendees",
  });
  const rootError = form.formState.errors.dinner_attendees?.root?.message
    ?? form.formState.errors.dinner_attendees?.message;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium leading-none">
          Who from your team will be attending the dinner, and what are their emails?{" "}
          <span className="text-destructive">*</span>
        </p>
        <p className="text-sm text-muted-foreground mt-2">Add one row per attendee.</p>
      </div>

      {fields.map((row, index) => (
        <div key={row.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-start">
          <FormField
            control={form.control}
            name={`dinner_attendees.${index}.name`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Attendee {index + 1} name</FormLabel>
                <FormControl>
                  <Input placeholder="Full name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name={`dinner_attendees.${index}.email`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Attendee {index + 1} email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="name@company.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => remove(index)}
            disabled={fields.length === 1}
            aria-label={`Remove attendee ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      {fields.length < MAX_ATTENDEES && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ name: "", email: "" })}
        >
          <Plus className="h-4 w-4 mr-1" /> Add another attendee
        </Button>
      )}
      {rootError && <p className="text-sm font-medium text-destructive">{rootError}</p>}
      <FormDescription className="sr-only">Dinner attendees</FormDescription>
    </div>
  );
};

export default AttendeesField;
