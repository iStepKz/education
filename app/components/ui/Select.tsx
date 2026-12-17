import type { ComponentProps } from "react";
import { fieldClassName } from "./Form";

type SelectProps = Omit<ComponentProps<"select">, "children"> & {
  label: string;
  labelClassName?: string;
  placeholder?: string;
  options: readonly { value: string; label: string }[];
};

export function Select({
  label, labelClassName, placeholder, options, className = fieldClassName, ...props
}: SelectProps) {
  return (
    <label className={labelClassName}>
      {label}{props.required && " *"}
      <select className={className} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}
