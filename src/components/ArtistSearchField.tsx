"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { Search, User } from "lucide-react";
import type { ArtistSearchResult } from "@/app/api/artist-search/route";
import { AlignedFormField } from "./AlignedFormField";

type Props = {
  value: string;
  imageUrl: string | null;
  onChange: (artist: string, imageUrl: string | null) => void;
  disabled?: boolean;
};

export function ArtistSearchField({
  value,
  imageUrl,
  onChange,
  disabled,
}: Props) {
  const [suggestions, setSuggestions] = useState<ArtistSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/artist-search?q=${encodeURIComponent(value)}`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as { artists: ArtistSearchResult[] };
        setSuggestions(data.artists ?? []);
        setOpen((data.artists?.length ?? 0) > 0);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function pickArtist(artist: ArtistSearchResult) {
    setSelectedName(artist.name);
    onChange(artist.name, artist.imageUrl);
    setOpen(false);
  }

  function handleInputChange(name: string) {
    setSelectedName(null);
    onChange(name, null);
  }

  return (
    <div ref={wrapRef} className="space-y-3">
      <AlignedFormField
        label="Artist / band"
        htmlFor="artist"
        required
        hint="Start typing to search — pick a name to load their photo."
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/40 pointer-events-none z-10" />
          <input
            id="artist"
            className="input input-bordered input-field pl-10"
            value={value}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            required
            disabled={disabled}
            placeholder="e.g. Taylor Swift"
            autoComplete="off"
          />
          {loading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 loading loading-spinner loading-sm" />
          )}

          {open && suggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full menu bg-base-100 rounded-xl border border-base-300 shadow-lg max-h-56 overflow-auto p-1">
              {suggestions.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    className="flex items-center gap-3 w-full"
                    onClick={() => pickArtist(a)}
                  >
                    <Image
                      src={a.imageUrl}
                      alt=""
                      width={40}
                      height={40}
                      className="rounded-full object-cover shrink-0"
                      unoptimized
                    />
                    <span className="font-medium">{a.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </AlignedFormField>

      <AnimatePresence mode="wait">
        {imageUrl ? (
          <motion.div
            key={imageUrl}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex items-center gap-4 p-4 rounded-2xl bg-base-200/80 border border-base-300"
          >
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-xl overflow-hidden shadow-md ring-2 ring-primary/30">
              <Image
                src={imageUrl}
                alt={selectedName || value}
                fill
                className="object-cover"
                sizes="112px"
                unoptimized
              />
            </div>
            <motion.div>
              <p className="text-micro">Artist photo</p>
              <p className="text-lg font-semibold font-[family-name:var(--font-jakarta)]">
                {selectedName || value}
              </p>
              <p className="text-sm text-base-content/60 mt-1">
                This image will show on your concert card.
              </p>
            </motion.div>
          </motion.div>
        ) : value.length >= 2 && !loading && suggestions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-base-300 text-sm text-base-content/60"
          >
            <User className="h-8 w-8 shrink-0 opacity-50" />
            <span>
              No photo found for this name. You can still save the concert —
              try the official spelling.
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
