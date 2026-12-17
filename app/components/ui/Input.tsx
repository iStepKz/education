import type { ComponentProps } from "react";
import { fieldClassName } from "./Form";

type InputProps = Omit<ComponentProps<"input">, "children"> & {
  label: string;
};

export function Input({ label, className = fieldClassName, ...props }: InputProps) {
  return (
    <label>
      {label}{props.required && " *"}
      <input className={className} {...props} />
    </label>
  );
}
