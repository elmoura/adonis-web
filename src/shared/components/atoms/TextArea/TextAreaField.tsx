import {
  Controller,
  type FieldValues,
  type Path,
  type UseFormReturn,
} from "react-hook-form";
import { TextArea, type TextAreaProps } from "./TextArea";

interface TextAreaFieldProps<T extends FieldValues>
  extends Omit<TextAreaProps, "name" | "form"> {
  form: UseFormReturn<T>;
  name: Path<T>;
}

export function TextAreaField<T extends FieldValues>({
  form,
  name,
  ...props
}: TextAreaFieldProps<T>) {
  const { control, formState } = form;
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <TextArea {...field} {...props} error={error} />}
    />
  );
}
