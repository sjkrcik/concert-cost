"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import type { AddressSearchResult } from "@/app/api/address-search/route";
import { AlignedFormField } from "./AlignedFormField";

type Props = {
  value: string;
  onChange: (address: string) => void;
  disabled?: boolean;
};

export function HomeAddressField({ value, onChange, disabled }: Props) {
  const [suggestions, setSuggestions] = useState<AddressSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searched, setSearched] = useState(false);
  const [picked, setPicked] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const skipSearchRef = useRef(value.trim().length > 0);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      setSearched(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/address-search?q=${encodeURIComponent(query.trim())}`
      );
      const data = (await res.json()) as { addresses: AddressSearchResult[] };
      const list = data.addresses ?? [];
      setSuggestions(list);
      setOpen(true);
      setSearched(true);
    } catch {
      setSuggestions([]);
      setOpen(false);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return;
    }

    if (picked || value.trim().length < 2) {
      if (value.trim().length < 2) {
        setSuggestions([]);
        setOpen(false);
        setSearched(false);
      }
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      if (!controller.signal.aborted) {
        fetchSuggestions(value);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, picked, fetchSuggestions]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function pickAddress(item: AddressSearchResult) {
    setPicked(true);
    onChange(item.label);
    setOpen(false);
    setSuggestions([]);
    setSearched(false);
  }

  function handleInputChange(next: string) {
    setPicked(false);
    onChange(next);
  }

  function handleFocus() {
    if (picked || value.trim().length < 2) return;
    if (suggestions.length > 0) {
      setOpen(true);
    } else {
      fetchSuggestions(value);
    }
  }

  const showEmpty = searched && !loading && suggestions.length === 0 && open;

  return (
    <div ref={wrapRef} className="relative z-20">
      <AlignedFormField
        label="Home address"
        htmlFor="home_address"
        hint="Start typing your street or city — pick a suggested address from the list."
      >
        <div className="relative overflow-visible">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/40 pointer-events-none z-10" />
          <input
            id="home_address"
            type="text"
            className="input input-bordered input-field pl-10"
            value={value}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={handleFocus}
            disabled={disabled}
            placeholder="Start typing… e.g. 123 Main St, Austin"
            autoComplete="off"
          />
          {loading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 loading loading-spinner loading-sm" />
          )}

          {open && suggestions.length > 0 && (
            <ul
              role="listbox"
              className="absolute left-0 right-0 top-full z-[200] mt-1 menu bg-base-100 rounded-xl border border-base-300 shadow-xl max-h-56 overflow-auto p-1"
            >
              {suggestions.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="flex items-start gap-2 w-full text-left py-2"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pickAddress(item)}
                  >
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                    <span className="text-sm leading-snug">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {showEmpty && (
            <p className="absolute left-0 right-0 top-full z-[200] mt-1 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm text-base-content/70 shadow-lg">
              No addresses found — try adding a city or zip code.
            </p>
          )}
        </div>
      </AlignedFormField>
    </div>
  );
}
