"use client";

import { useMemo, useRef, useState } from "react";
import { useApplications } from "@/hooks/useApplications";
import { isBrowserStorage } from "@/lib/api";
import { todayLocal } from "@/lib/dates";
import {
  defaultFilters,
  filterApplications,
  type FilterState,
} from "@/lib/filters";
import { computeStats, weeklyCounts } from "@/lib/stats";
import type { ApplicationInput, JobApplication, Status } from "@/lib/types";
import { ApplicationForm } from "./ApplicationForm";
import { ApplicationTable } from "./ApplicationTable";
import { Filters } from "./Filters";
import { StatsCards } from "./StatsCards";
import { WeeklyChart } from "./WeeklyChart";

type FormState = { mode: "closed" } | { mode: "add" } | { mode: "edit"; item: JobApplication };

export function JobTracker() {
  const { items, loading, error, reload, create, update, remove, reset } =
    useApplications();
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [form, setForm] = useState<FormState>({ mode: "closed" });
  const [announcement, setAnnouncement] = useState("");
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const stats = useMemo(() => computeStats(items), [items]);
  const weekly = useMemo(() => weeklyCounts(items), [items]);
  const visible = useMemo(
    () => filterApplications(items, filters),
    [items, filters],
  );

  function openForm(next: FormState, trigger: HTMLElement | null) {
    returnFocusRef.current = trigger;
    setForm(next);
  }

  function closeForm() {
    setForm({ mode: "closed" });
    // Wait for the dialog to unmount, then restore focus.
    requestAnimationFrame(() => returnFocusRef.current?.focus());
  }

  async function handleSubmit(input: ApplicationInput) {
    if (form.mode === "edit") {
      await update(form.item.id, input);
      setAnnouncement(`Saved changes to ${input.company}.`);
    } else {
      await create(input);
      setAnnouncement(`Added ${input.company}, ${input.role}.`);
    }
  }

  async function handleStatusChange(item: JobApplication, status: Status) {
    const patch: Partial<ApplicationInput> = { status };
    // Leaving the wishlist means it was just applied to.
    if (status !== "Wishlist" && !item.appliedOn) patch.appliedOn = todayLocal();
    try {
      await update(item.id, patch);
      setAnnouncement(`${item.company} moved to ${status}.`);
    } catch (e) {
      setAnnouncement(`Could not update ${item.company}: ${(e as Error).message}`);
    }
  }

  async function handleDelete(item: JobApplication) {
    if (!window.confirm(`Delete ${item.company}, ${item.role}?`)) return;
    try {
      await remove(item.id);
      setAnnouncement(`Deleted ${item.company}.`);
    } catch (e) {
      setAnnouncement(`Could not delete ${item.company}: ${(e as Error).message}`);
    }
  }

  const filtered =
    filters.status !== "All" || filters.query.trim() !== "";

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Job Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every application, its status and how your search is going.
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => openForm({ mode: "add" }, e.currentTarget)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Add application
        </button>
      </header>

      {isBrowserStorage && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-900">
          <span>
            <strong className="font-semibold">Demo mode.</strong> Your changes
            are saved in this browser only, so feel free to try everything.
          </span>
          <button
            type="button"
            onClick={async () => {
              await reset();
              setAnnouncement("Demo data reset.");
            }}
            className="font-medium underline underline-offset-2 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            Reset demo data
          </button>
        </p>
      )}

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {error ? (
        <div role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          Could not load applications: {error}{" "}
          <button type="button" onClick={reload} className="font-medium underline">
            Try again
          </button>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-600" aria-busy="true">
          Loading applications…
        </p>
      ) : (
        <>
          <section aria-label="Summary" className="grid gap-4 lg:grid-cols-[1fr_minmax(0,28rem)]">
            <StatsCards stats={stats} />
            <WeeklyChart data={weekly} />
          </section>

          <section aria-labelledby="applications-heading" className="flex flex-col gap-4">
            <h2 id="applications-heading" className="sr-only">
              Applications
            </h2>
            <Filters
              value={filters}
              counts={stats.byStatus}
              total={stats.total}
              onChange={setFilters}
            />
            <p className="text-sm text-slate-600" aria-live="polite">
              Showing {visible.length} of {items.length}
            </p>
            <ApplicationTable
              items={visible}
              onEdit={(item, trigger) => openForm({ mode: "edit", item }, trigger)}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              emptyMessage={
                filtered
                  ? "No applications match these filters."
                  : "No applications yet. Add your first one to get started."
              }
            />
          </section>
        </>
      )}

      {form.mode !== "closed" && (
        <ApplicationForm
          key={form.mode === "edit" ? form.item.id : "new"}
          initial={form.mode === "edit" ? form.item : undefined}
          onSubmit={handleSubmit}
          onClose={closeForm}
        />
      )}
    </div>
  );
}
