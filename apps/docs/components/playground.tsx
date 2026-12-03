"use client";

import { useMemo, useState } from "react";
import { Demo, type Values } from "@/components/demos";
import { CodeBlock, CopyButton } from "@/components/code";
import { INSTALL, type ComponentDoc, type Control } from "@/lib/registry";

function initialValues(controls: Control[] = []): Values {
  const out: Values = {};
  for (const control of controls) out[control.key] = control.value;
  return out;
}

const rowLabel = "truncate text-[12.5px] text-muted-foreground";

const rangeInput =
  "h-[18px] min-w-0 flex-1 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-foreground/12 [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-foreground/12 [&::-webkit-slider-thumb]:mt-[-4px] [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-[0_1px_2px_rgb(0_0_0/0.25)]";

function ControlRow({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: string | number | boolean;
  onChange: (next: string | number | boolean) => void;
}) {
  if (control.kind === "text") {
    return (
      <div className="grid min-h-[34px] grid-cols-[96px_minmax(0,1fr)] items-center gap-3 px-1.5 py-0.5">
        <label htmlFor={`p-${control.key}`} className={rowLabel}>
          {control.label}
        </label>
        <input
          id={`p-${control.key}`}
          type="text"
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className="h-7 w-full rounded-[7px] bg-background px-2.5 text-[12.5px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_9%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </div>
    );
  }

  if (control.kind === "range") {
    const digits = control.digits ?? 0;
    return (
      <div className="grid min-h-[34px] grid-cols-[96px_minmax(0,1fr)] items-center gap-3 px-1.5 py-0.5">
        <label htmlFor={`p-${control.key}`} className={rowLabel}>
          {control.label}
        </label>
        <div className="flex min-w-0 items-center gap-2.5">
          <input
            id={`p-${control.key}`}
            type="range"
            min={control.min}
            max={control.max}
            step={control.step}
            value={Number(value)}
            onChange={(event) => onChange(Number(event.target.value))}
            className={rangeInput}
          />
          <span className="w-[46px] text-right font-mono text-[11.5px] tabular-nums text-muted-foreground">
            {Number(value).toFixed(digits)}
            {control.suffix ?? ""}
          </span>
        </div>
      </div>
    );
  }

  if (control.kind === "seg") {
    return (
      <div className="grid min-h-[34px] grid-cols-[96px_minmax(0,1fr)] items-center gap-3 px-1.5 py-0.5">
        <label className={rowLabel}>{control.label}</label>
        <div className="inline-flex gap-0.5 rounded-lg bg-foreground/5 p-0.5">
          {control.options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`h-6 rounded-md px-2 text-[11.5px] transition-colors ${
                value === option
                  ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-[34px] grid-cols-[96px_minmax(0,1fr)] items-center gap-3 px-1.5 py-0.5">
      <label className={rowLabel}>{control.label}</label>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(value)}
        aria-label={control.label}
        onClick={() => onChange(!value)}
        className={`relative h-5 w-[34px] rounded-full transition-colors ${
          value ? "bg-foreground" : "bg-foreground/15"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-background transition-transform ${
            value ? "translate-x-3.5" : ""
          }`}
        />
      </button>
    </div>
  );
}

export function Playground({ doc }: { doc: ComponentDoc }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [values, setValues] = useState<Values>(() => initialValues(doc.controls));
  const install = INSTALL(doc.slug);
  const code = useMemo(() => doc.usage, [doc.usage]);

  return (
    <>
      <div className="mt-7 overflow-hidden rounded-[14px] bg-background shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent),var(--shadow-soft)]">
        <div className="flex items-center justify-between gap-2 border-b border-foreground/7 p-2">
          <div role="tablist" aria-label="Preview or code" className="inline-flex items-center gap-0.5 rounded-[9px] bg-foreground/4 p-0.5">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "preview"}
              onClick={() => setTab("preview")}
              className={`h-[26px] rounded-[7px] px-2.5 text-[12.5px] transition-colors ${
                tab === "preview"
                  ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "code"}
              onClick={() => setTab("code")}
              className={`h-[26px] rounded-[7px] px-2.5 text-[12.5px] transition-colors ${
                tab === "code"
                  ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Code
            </button>
          </div>
          <CopyButton value={code} label="Copy code" />
        </div>

        {tab === "preview" ? (
          <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,color-mix(in_oklab,var(--foreground)_3%,transparent),transparent_70%)] px-6 py-8">
            <div className="dotted-field pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(80%_80%_at_50%_50%,#000,transparent_85%)]" />
            <div className="relative z-1 flex w-full justify-center">
              <Demo slug={doc.slug} values={values} />
            </div>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-auto bg-foreground/[0.025] px-4.5 py-4 font-mono text-[12.5px] leading-7 text-foreground/80">
            <CodeBlock code={code} />
          </div>
        )}
      </div>

      <div className="mt-3.5 flex items-center gap-2.5 overflow-x-auto rounded-[10px] bg-foreground/3 px-3 py-2.5 font-mono text-[12.5px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]">
        <span className="select-none text-muted-foreground">$</span>
        <code className="flex-1 whitespace-nowrap">{install}</code>
        <CopyButton value={install} label="Copy" />
      </div>

      {doc.controls?.length ? (
        <div className="mt-3.5 rounded-xl bg-foreground/[0.025] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]">
          <div className="flex items-center justify-between border-b border-foreground/6 px-3.5 py-2.5 text-[12.5px] font-medium">
            <span>Props</span>
            <button
              type="button"
              onClick={() => setValues(initialValues(doc.controls))}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset
            </button>
          </div>
          <div className="grid gap-0.5 p-2">
            {doc.controls.map((control) => (
              <ControlRow
                key={control.key}
                control={control}
                value={values[control.key]}
                onChange={(next) => setValues((prev) => ({ ...prev, [control.key]: next }))}
              />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ExampleDemo({ demo, slug }: { demo: string; slug: string }) {
  return (
    <div className="mt-3 overflow-hidden rounded-[14px] bg-background shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent),var(--shadow-soft)]">
      <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,color-mix(in_oklab,var(--foreground)_3%,transparent),transparent_70%)] px-6 py-8">
        <div className="dotted-field pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(80%_80%_at_50%_50%,#000,transparent_85%)]" />
        <div className="relative z-1 flex w-full justify-center">
          <Demo slug={slug} variant={demo} />
        </div>
      </div>
    </div>
  );
}
