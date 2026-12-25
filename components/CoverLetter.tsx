"use client";

import { useState, useRef, useCallback } from "react";
import { copyTextToClipboard } from "@/lib/utils";
import Icon from "@/components/Icon";
import type { ComponentType } from "react";
import SpecularButtonJs from "@/components/SpecularButton";

const SpecularButton = SpecularButtonJs as unknown as ComponentType<
  Record<string, unknown>
>;

type GenerateStatus = "idle" | "generating" | "success" | "error";

type FieldKey =
  | "name"
  | "email"
  | "phone"
  | "address"
  | "company"
  | "role"
  | "recipient"
  | "companyAddress"
  | "proofOfWork"
  | "companyObservation"
  | "productInsight";

const initialValues: Record<FieldKey, string> = {
  name: "",
  email: "",
  phone: "",
  address: "",
  company: "",
  role: "",
  recipient: "",
  companyAddress: "",
  proofOfWork: "",
  companyObservation: "",
  productInsight: "",
};

const sections: { title: string; fields: { label: string; key: FieldKey }[] }[] = [
  {
    title: "About you",
    fields: [
      { label: "Name", key: "name" },
      { label: "Email", key: "email" },
      { label: "Phone", key: "phone" },
      { label: "Address", key: "address" },
    ],
  },
  {
    title: "The role",
    fields: [
      { label: "Company", key: "company" },
      { label: "Role", key: "role" },
      { label: "Recipient", key: "recipient" },
      { label: "Company address", key: "companyAddress" },
    ],
  },
  {
    title: "Make it personal",
    fields: [
      { label: "Proof of work", key: "proofOfWork" },
      { label: "Company observation", key: "companyObservation" },
      { label: "Product and insight", key: "productInsight" },
    ],
  },
];

const requiredKeys: FieldKey[] = ["name", "company", "role"];

const errorMessages: Record<FieldKey, string> = {
  name: "Please add your name",
  company: "Please add the company",
  role: "Please add the role",
  email: "",
  phone: "",
  address: "",
  recipient: "",
  companyAddress: "",
  proofOfWork: "",
  companyObservation: "",
  productInsight: "",
};

function AutoGrowTextarea({
  value,
  onChange,
  placeholder,
  hasError,
  inputRef,
  maxRows = 4,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  hasError?: boolean;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
  maxRows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const setRef = (el: HTMLTextAreaElement | null) => {
    ref.current = el;
    inputRef?.(el);
  };

  const resize = () => {
    if (ref.current) {
      ref.current.style.height = "auto";
      ref.current.style.height = `${Math.min(ref.current.scrollHeight, maxRows * 24)}px`;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e);
    resize();
  };

  return (
    <textarea
      ref={setRef}
      rows={1}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      aria-invalid={hasError || undefined}
      className={`field resize-none ${
        hasError ? "border-danger focus:border-danger focus:ring-danger/30" : ""
      }`}
    />
  );
}

function CardSection({
  title,
  fields,
  values,
  errors,
  onChange,
  registerRef,
}: {
  title: string;
  fields: { label: string; key: FieldKey }[];
  values: Record<FieldKey, string>;
  errors: Partial<Record<FieldKey, boolean>>;
  onChange: (key: FieldKey, value: string) => void;
  registerRef: (key: FieldKey, el: HTMLTextAreaElement | null) => void;
}) {
  return (
    <div className="card space-y-4">
      <p className="eyebrow">{title}</p>
      <div className="space-y-3">
        {fields.map((field) => (
          <div key={field.key} className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">
              {field.label}
            </p>
            <AutoGrowTextarea
              value={values[field.key]}
              onChange={(e) => onChange(field.key, e.target.value)}
              placeholder={field.label}
              hasError={errors[field.key]}
              inputRef={(el) => registerRef(field.key, el)}
            />
            {errors[field.key] && (
              <p className="text-xs font-medium text-danger">
                {errorMessages[field.key]}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolbarButton({
  onClick,
  disabled,
  children,
  icon,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:border-accent hover:text-accent active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:text-ink disabled:hover:scale-100"
    >
      {icon}
      {children}
    </button>
  );
}

function GenerateButton({
  onClick,
  isSubmitting,
  label,
}: {
  onClick: () => void;
  isSubmitting: boolean;
  label: string;
}) {
  return (
    <SpecularButton
      onClick={onClick}
      disabled={isSubmitting}
      className="hover:brightness-90"
      style={{ padding: "14px 32px", fontSize: "14px", fontWeight: 600 }}
      radius={999}
      tint="rgb(var(--spark))"
      tintOpacity={1}
      textColor="#ffffff"
      lineColor="#ffffff"
      baseColor="#e5566a"
      intensity={1}
      idleIntensity={0.35}
      shineSize={10}
      shineFade={34}
      thickness={1.2}
      glow={1}
      followMouse
      proximity={250}
    >
      {isSubmitting && <Icon name="spark" className="h-4 w-4 animate-spin" />}
      {label}
    </SpecularButton>
  );
}

function LetterDisplay({
  letter,
  onCopy,
  onDownload,
  onRegenerate,
  onEdit,
  copied,
}: {
  letter: string;
  onCopy: () => void;
  onDownload: () => void;
  onRegenerate: () => void;
  onEdit: () => void;
  copied: boolean;
}) {
  const paragraphs = letter.split(/\n{2,}/);

  return (
    <div className="card max-w-2xl mx-auto">
      <div className="whitespace-pre-wrap font-display text-base leading-relaxed text-ink/90">
        {paragraphs.map((p, i) => (
          <p key={i} className={i > 0 ? "mt-4" : ""}>
            {p}
          </p>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
        <ToolbarButton onClick={onCopy} icon={<Icon name="check" className="h-4 w-4" />}>
          {copied ? "Copied" : "Copy"}
        </ToolbarButton>
        <ToolbarButton onClick={onDownload} icon={<Icon name="building" className="h-4 w-4" />}>
          Download
        </ToolbarButton>
        <ToolbarButton onClick={onRegenerate} icon={<Icon name="arrow" className="h-4 w-4" />}>
          Regenerate
        </ToolbarButton>
        <ToolbarButton onClick={onEdit} icon={<Icon name="arrow" className="h-4 w-4" />}>
          Edit
        </ToolbarButton>
      </div>
    </div>
  );
}

export default function CoverLetter() {
  const [values, setValues] = useState<Record<FieldKey, string>>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [letter, setLetter] = useState<string | null>(null);
  const [status, setStatus] = useState<GenerateStatus>("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fieldRefs = useRef<Partial<Record<FieldKey, HTMLTextAreaElement | null>>>({});

  const registerRef = useCallback((key: FieldKey, el: HTMLTextAreaElement | null) => {
    fieldRefs.current[key] = el;
  }, []);

  const handleFieldChange = useCallback((key: FieldKey, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
  }, []);

  const findFirstMissing = (): FieldKey | null => {
    for (const key of requiredKeys) {
      if (!values[key].trim()) return key;
    }
    return null;
  };

  const generateLetter = useCallback(async () => {
    if (isSubmitting) return;

    const missing = findFirstMissing();
    if (missing) {
      const newErrors: Partial<Record<FieldKey, boolean>> = {};
      for (const key of requiredKeys) {
        if (!values[key].trim()) newErrors[key] = true;
      }
      setErrors(newErrors);
      fieldRefs.current[missing]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);
    setStatus("generating");
    setErrorMsg(null);

    try {
      const response = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: crypto.randomUUID(), ...values }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to generate cover letter");
      }

      const result = await response.json();
      setLetter(result.letter);
      setStatus("success");
    } catch (err) {
      console.error("Cover letter generation error:", err);
      setStatus("error");
      setLetter(null);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [values, isSubmitting]);

  const handleCopy = useCallback(() => {
    if (!letter) return;
    copyTextToClipboard(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [letter]);

  const handleDownload = useCallback(() => {
    if (!letter) return;
    const blob = new Blob([letter], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cover-letter-${values.company.trim() || "draft"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [letter, values.company]);

  const handleRegenerate = useCallback(() => {
    setLetter(null);
    setStatus("idle");
    setErrorMsg(null);
    generateLetter();
  }, [generateLetter]);

  const handleEdit = useCallback(() => {
    setLetter(null);
    setStatus("idle");
    setErrorMsg(null);
  }, []);

  const buttonLabel =
    status === "generating" && isSubmitting
      ? "Writing your letter…"
      : status === "error"
      ? "Try again"
      : "Generate cover letter";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="page-title">Cover Letter</h1>
      </div>

      {letter && status === "success" ? (
        <LetterDisplay
          letter={letter}
          onCopy={handleCopy}
          onDownload={handleDownload}
          onRegenerate={handleRegenerate}
          onEdit={handleEdit}
          copied={copied}
        />
      ) : (
        <>
          {status === "error" && errorMsg && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sections.map((section) => (
              <CardSection
                key={section.title}
                title={section.title}
                fields={section.fields}
                values={values}
                errors={errors}
                onChange={handleFieldChange}
                registerRef={registerRef}
              />
            ))}
          </div>

          {/* Sticky bottom generate bar */}
          <div className="sticky bottom-0 -mx-6 mt-8 border-t border-line bg-paper/95 px-6 py-4 backdrop-blur">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">
                Name, company and role are required.
              </p>
              <GenerateButton
                onClick={generateLetter}
                isSubmitting={isSubmitting}
                label={buttonLabel}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
