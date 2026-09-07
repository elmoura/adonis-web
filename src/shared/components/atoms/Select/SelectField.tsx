import {
  Controller,
  type FieldValues,
  type Path,
  type UseFormReturn,
} from "react-hook-form";
import { Select, type SelectProps } from "./Select";

interface SelectFieldProps<T extends FieldValues>
  extends Omit<SelectProps, "name" | "form"> {
  form: UseFormReturn<T>;
  name: Path<T>;
}

export function SelectField<T extends FieldValues>({
  form,
  name,
  ...props
}: SelectFieldProps<T>) {
  const { control, formState } = form;
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <Select {...field} {...props} error={error} />}
    />
  );
}
