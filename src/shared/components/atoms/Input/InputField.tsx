import {
  Controller,
  type FieldValues,
  type Path,
  type UseFormReturn,
} from "react-hook-form";
import { Input, type InputProps } from "./Input";

interface InputFieldProps<T extends FieldValues>
  extends Omit<InputProps, "name" | "form"> {
  form: UseFormReturn<T>;
  name: Path<T>;
}

export function InputField<T extends FieldValues>({
  form,
  name,
  ...props
}: InputFieldProps<T>) {
  const { control, formState } = form;
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <Input {...field} {...props} error={error} />}
    />
  );
}
