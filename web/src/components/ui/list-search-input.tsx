// Ported from Rakazo e64d73292179c16b29e4282b4ce6255e6e05d8be (Apache-2.0). Changes: third_party/Rakazo/UI-WEB-SOURCES.json.
import { KadaIcon } from "./kada-icon";
import type { Ref } from "react";


export function ListSearchInput({
  query,
  setQuery,
  label,
  placeholder,
  inputRef,
  disabled = false,
}: {
  query: string;
  setQuery: (query: string) => void;
  label: string;
  placeholder: string;
  inputRef?: Ref<HTMLInputElement>;
  disabled?: boolean;
}) {
  const shared = {
    ref: inputRef,
    value: query,
    "aria-label": label,
    placeholder,
    autoComplete: "off",
    disabled,
  };

  return (
    <div data-slot="list-search" className="list-search">
      <span className="search-icon">
        <KadaIcon name="search" size={18} />
      </span>
      <input
        {...shared}
        data-slot="input-group-control"
        className="min-w-0 flex-1 bg-transparent py-1 pr-2 text-body outline-none placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed disabled:opacity-50"
        onChange={(event) => setQuery(event.target.value)}
      />
    </div>
  );
}
