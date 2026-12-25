import { Icon } from "./icons";

export function SearchField({ label, placeholder, defaultValue }: { label: string; placeholder: string; defaultValue: string }) {
  return (
    <label className="relative flex min-w-60 flex-1 items-center">
      <span className="sr-only">{label}</span>
      <Icon name="search" className="pointer-events-none absolute left-4 h-5 w-5 text-violet-deep" />
      <input type="search" name="q" maxLength={100} defaultValue={defaultValue} placeholder={placeholder} className="field w-full !rounded-full !pl-12" />
    </label>
  );
}
