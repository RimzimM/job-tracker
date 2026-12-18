"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { todayLocal } from "@/lib/dates";
import {
  applicationInputSchema,
  toFieldErrors,
  type FieldErrors,
} from "@/lib/schema";
import {
  STATUSES,
  type ApplicationInput,
  type JobApplication,
} from "@/lib/types";

interface Props {
  initial?: JobApplication;
  onSubmit: (input: ApplicationInput) => Promise<unknown>;
  onClose: () => void;
}

const empty: ApplicationInput = {
  company: "",
  role: "",
  location: "",
  status: "Applied",
  appliedOn: "",
  jobUrl: "",
  salary: "",
  notes: "",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal form for adding or editing an application.
 * Accessible: labelled dialog, focus moves in on open, Tab is trapped,
 * Escape closes, and errors are tied to their fields.
 */
export function ApplicationForm({ initial, onSubmit, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<ApplicationInput>(() =>
    initial
      ? {
          company: initial.company,
          role: initial.role,
          location: initial.location,
          status: initial.status,
          appliedOn: initial.appliedOn,
          jobUrl: initial.jobUrl,
          salary: initial.salary,
          notes: initial.notes,
        }
      : { ...empty, appliedOn: todayLocal() },
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const nodes =
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function set<K extends keyof ApplicationInput>(
    key: K,
    value: ApplicationInput[K],
  ) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = applicationInputSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error);
      setErrors(fieldErrors);
      const firstBad = Object.keys(fieldErrors)[0];
      dialogRef.current
        ?.querySelector<HTMLElement>(`[name="${firstBad}"]`)
        ?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
      onClose();
    } catch (err) {
      setErrors(
        err instanceof ApiError && Object.keys(err.fields).length
          ? err.fields
          : { form: (err as Error).message },
      );
    } finally {
      setSubmitting(false);
    }
  }

  const field = (name: keyof ApplicationInput) => ({
    id: `field-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `error-${name}` : undefined,
  });

  const inputClass =
    "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 aria-[invalid=true]:border-rose-500";

  const ErrorText = ({ name }: { name: string }) =>
    errors[name] ? (
      <p id={`error-${name}`} className="mt-1 text-xs text-rose-700">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          {initial ? "Edit application" : "Add application"}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {errors.form && (
            <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
              {errors.form}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="field-company" className="text-sm font-medium text-slate-700">
                Company <span aria-hidden="true">*</span>
              </label>
              <input
                ref={firstFieldRef}
                {...field("company")}
                required
                value={values.company}
                onChange={(e) => set("company", e.target.value)}
                className={inputClass}
              />
              <ErrorText name="company" />
            </div>
            <div>
              <label htmlFor="field-role" className="text-sm font-medium text-slate-700">
                Role <span aria-hidden="true">*</span>
              </label>
              <input
                {...field("role")}
                required
                value={values.role}
                onChange={(e) => set("role", e.target.value)}
                className={inputClass}
              />
              <ErrorText name="role" />
            </div>
            <div>
              <label htmlFor="field-status" className="text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                {...field("status")}
                value={values.status}
                onChange={(e) =>
                  set("status", e.target.value as ApplicationInput["status"])
                }
                className={inputClass}
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="field-appliedOn" className="text-sm font-medium text-slate-700">
                Date applied
              </label>
              <input
                type="date"
                {...field("appliedOn")}
                value={values.appliedOn}
                onChange={(e) => set("appliedOn", e.target.value)}
                className={inputClass}
              />
              <ErrorText name="appliedOn" />
            </div>
            <div>
              <label htmlFor="field-location" className="text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                {...field("location")}
                value={values.location}
                onChange={(e) => set("location", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-salary" className="text-sm font-medium text-slate-700">
                Salary
              </label>
              <input
                {...field("salary")}
                value={values.salary}
                onChange={(e) => set("salary", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-jobUrl" className="text-sm font-medium text-slate-700">
              Job posting URL
            </label>
            <input
              type="url"
              inputMode="url"
              placeholder="https://"
              {...field("jobUrl")}
              value={values.jobUrl}
              onChange={(e) => set("jobUrl", e.target.value)}
              className={inputClass}
            />
            <ErrorText name="jobUrl" />
          </div>

          <div>
            <label htmlFor="field-notes" className="text-sm font-medium text-slate-700">
              Notes
            </label>
            <textarea
              {...field("notes")}
              rows={3}
              value={values.notes}
              onChange={(e) => set("notes", e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {submitting ? "Saving…" : initial ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
