import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id?: string;
  label?: string;
  prefixSlot?: ReactNode;
}

export function Input({
  id,
  label,
  prefixSlot,
  className,
  required,
  ...props
}: InputProps) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-1.5">
      {label ? (
        <span className="text-sm font-medium text-foreground">
          {label}
          {required ? <span className="text-primary"> *</span> : null}
        </span>
      ) : null}
      <span className="flex w-full items-center border border-border bg-background">
        {prefixSlot ? (
          <span className="border-r border-border px-2.5 py-2.5 text-sm">
            {prefixSlot}
          </span>
        ) : null}
        <input
          id={id}
          required={required}
          className={cn(
            "h-10 w-full bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:font-light placeholder:text-muted-foreground",
            className,
          )}
          {...props}
        />
      </span>
    </label>
  );
}

interface SearchInputProps
  extends Omit<InputProps, "onChange" | "type" | "prefixSlot"> {
  value: string;
  onValueChange: (value: string) => void;
}

export function SearchInput({
  value,
  onValueChange,
  placeholder = "Search...",
  ...props
}: SearchInputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onValueChange(event.target.value);
  };

  return (
    <Input
      id="search-ciscs"
      type="search"
      value={value}
      placeholder={placeholder}
      prefixSlot={
        <Search className="size-4 text-muted-foreground" strokeWidth={1.8} />
      }
      onChange={handleChange}
      {...props}
    />
  );
}
