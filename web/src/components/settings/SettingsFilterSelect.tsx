// Thin adapter of the installed Rakazo / Base UI Select. Each page owns its filter state.
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function SettingsFilterSelect({ value, onChange, options, label, disabled = false }: { value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; label: string; disabled?: boolean }) {
  return <Select items={options} value={value} onValueChange={next => { if (next !== null) onChange(next); }} disabled={disabled}>
    <SelectTrigger className="settings-filter" aria-label={label}><SelectValue /></SelectTrigger>
    <SelectContent align="end">{options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
  </Select>;
}
