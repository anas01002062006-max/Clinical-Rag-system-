"use client";

import { useSyncExternalStore } from "react";

export type ToastVariant = "default" | "success" | "warning" | "error";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

// A tiny external store for toasts. Avoids pulling in a state library just
// for a notification queue that a handful of components read from.
let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return toasts;
}

function push(t: Omit<ToastItem, "id">) {
  const id = Math.random().toString(36).slice(2);
  toasts = [...toasts, { ...t, id }];
  emit();
  setTimeout(() => dismiss(id), 4500);
  return id;
}

function dismiss(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function useToast() {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => [] as ToastItem[]);
  return { toasts: current, toast: push, dismiss };
}
