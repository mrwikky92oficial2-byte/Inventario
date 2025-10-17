import type { PropsWithChildren, ReactNode } from 'react';

type TextInputProps = PropsWithChildren<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}>;

export function TextInput({ label, value, onChange, type = 'text' }: TextInputProps) {
  return (
    <label className="block text-sm">
      <div className="text-neutral-700 mb-1">{label}</div>
      <input
        type={type}
        className="w-full rounded border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-400"
        value={value}
        onChange={(e) => onChange((e.target as HTMLInputElement).value)}
      />
    </label>
  );
}

type NumberInputProps = PropsWithChildren<{
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
}>;

export function NumberInput({ label, value, onChange, step }: NumberInputProps) {
  return (
    <label className="block text-sm">
      <div className="text-neutral-700 mb-1">{label}</div>
      <input
        type="number"
        step={step ?? 1}
        className="w-full rounded border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-400"
        value={value}
        onChange={(e) => onChange(parseFloat((e.target as HTMLInputElement).value) || 0)}
      />
    </label>
  );
}

type SwitchProps = PropsWithChildren<{
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}>;

export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <label className="inline-flex items-center gap-2 text-sm select-none">
      <input type="checkbox" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
      <span>{label}</span>
    </label>
  );
}

type SectionProps = PropsWithChildren<{
  title: string;
  actions?: ReactNode;
}>;

export function Section({ title, actions, children }: SectionProps) {
  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-neutral-800">{title}</h3>
        {actions}
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </section>
  );
}
