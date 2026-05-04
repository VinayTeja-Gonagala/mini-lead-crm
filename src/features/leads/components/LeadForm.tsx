import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { isValidEmail } from "../utils/validation";
import type { Lead, LeadCreateInput } from "../types";

export interface LeadFormValues {
  name: string;
  email: string;
  phone: string;
  source: string;
}

interface Props {
  initial?: Partial<Lead>;
  submitLabel?: string;
  submitting?: boolean;
  serverError?: string | null;
  onSubmit: (values: LeadCreateInput) => void;
  onCancel?: () => void;
}

export function LeadForm({
  initial,
  submitLabel = "Save",
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LeadFormValues>({
    mode: "onChange",
    defaultValues: {
      name: initial?.name ?? "",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
      source: initial?.source ?? "",
    },
  });

  const submit = handleSubmit((values) => {
    onSubmit({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
      source: values.source.trim() || undefined,
    });
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Name" htmlFor="name" error={errors.name?.message} required>
        <Input
          id="name"
          autoComplete="name"
          invalid={Boolean(errors.name)}
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "At least 2 characters" },
          })}
        />
      </Field>

      <Field label="Email" htmlFor="email" error={errors.email?.message} required>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          invalid={Boolean(errors.email)}
          {...register("email", {
            required: "Email is required",
            validate: (v) => isValidEmail(v) || "Enter a valid email address",
          })}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Optional"
            {...register("phone")}
          />
        </Field>

        <Field label="Source" htmlFor="source" error={errors.source?.message}>
          <Input
            id="source"
            list="lead-sources"
            placeholder="website, referral, campaign…"
            {...register("source")}
          />
          <datalist id="lead-sources">
            <option value="website" />
            <option value="referral" />
            <option value="campaign" />
            <option value="event" />
          </datalist>
        </Field>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={submitting} disabled={!isValid}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
