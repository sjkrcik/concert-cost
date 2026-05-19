"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, totalCost } from "@/lib/calculations";
import { COST_CATEGORIES } from "@/lib/types";
import { AlignedFormField } from "./AlignedFormField";
import { ArtistSearchField } from "./ArtistSearchField";
import { AlertBanner } from "./ui/AlertBanner";
import { Button } from "./ui/Button";
import { useToast } from "./ui/Toast";

const emptyCosts = {
  ticket_cost: "0",
  ticket_fees: "0",
  parking_cost: "0",
  food_drink_cost: "0",
  merchandise_cost: "0",
  lodging_cost: "0",
  travel_cost: "0",
  other_cost: "0",
};

const initial = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "",
  hours_at_event: "",
  notes: "",
  fun_rating: 7,
  ...emptyCosts,
};

export function AddConcertForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalBump, setTotalBump] = useState(false);
  const [artistImageUrl, setArtistImageUrl] = useState<string | null>(null);
  const prevTotal = useRef(0);

  const liveTotal = useMemo(() => {
    return totalCost({
      ticket_cost: parseFloat(form.ticket_cost) || 0,
      ticket_fees: parseFloat(form.ticket_fees) || 0,
      parking_cost: parseFloat(form.parking_cost) || 0,
      food_drink_cost: parseFloat(form.food_drink_cost) || 0,
      merchandise_cost: parseFloat(form.merchandise_cost) || 0,
      lodging_cost: parseFloat(form.lodging_cost) || 0,
      travel_cost: parseFloat(form.travel_cost) || 0,
      other_cost: parseFloat(form.other_cost) || 0,
    });
  }, [form]);

  useEffect(() => {
    if (liveTotal !== prevTotal.current && prevTotal.current > 0) {
      setTotalBump(true);
      const t = setTimeout(() => setTotalBump(false), 350);
      return () => clearTimeout(t);
    }
    prevTotal.current = liveTotal;
  }, [liveTotal]);

  function updateField(key: string, value: string | number) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }

  function resetForm() {
    setForm(initial);
    setArtistImageUrl(null);
  }

  function handleArtistChange(artist: string, imageUrl: string | null) {
    setForm((prev) => ({ ...prev, artist }));
    setArtistImageUrl(imageUrl);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const hours = parseFloat(form.hours_at_event);
    if (!hours || hours <= 0) {
      setError("Please enter how many hours you were at the event (must be greater than 0).");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("You need to be logged in to save a concert.");
      setLoading(false);
      return;
    }

    const payload = {
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      artist_image_url: artistImageUrl,
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: parseFloat(form.distance_from_home) || 0,
      hours_at_event: hours,
      ticket_cost: parseFloat(form.ticket_cost) || 0,
      ticket_fees: parseFloat(form.ticket_fees) || 0,
      parking_cost: parseFloat(form.parking_cost) || 0,
      food_drink_cost: parseFloat(form.food_drink_cost) || 0,
      merchandise_cost: parseFloat(form.merchandise_cost) || 0,
      lodging_cost: parseFloat(form.lodging_cost) || 0,
      travel_cost: parseFloat(form.travel_cost) || 0,
      other_cost: parseFloat(form.other_cost) || 0,
      fun_rating: form.fun_rating,
      notes: form.notes.trim() || null,
    };

    const { error: insertError } = await supabase.from("concerts").insert(payload);
    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    showToast("Concert saved! Check My Concerts or Dashboard.");
    resetForm();
    setLoading(false);
    router.refresh();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
  <>
    <form id="add-concert-form" onSubmit={handleSubmit} className="space-y-4 max-w-3xl pb-28 md:pb-8 page-enter">
      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}

      <section className="card-elevated">
        <div className="card-body space-y-3">
          <h2 className="text-section-title">Concert details</h2>
          <p className="text-micro -mt-2">Tell us about the show you went to.</p>
          <ArtistSearchField
            value={form.artist}
            imageUrl={artistImageUrl}
            onChange={handleArtistChange}
            disabled={loading}
          />
          <AlignedFormField
            label="Concert name"
            htmlFor="concert_name"
            required
            hint="Tour or show name, e.g. Eras Tour."
          >
            <input
              id="concert_name"
              className="input input-bordered input-field"
              value={form.concert_name}
              onChange={(e) => updateField("concert_name", e.target.value)}
              required
              disabled={loading}
              placeholder="e.g. Eras Tour"
            />
          </AlignedFormField>
          <AlignedFormField label="Venue" htmlFor="venue" required>
            <input id="venue" className="input input-bordered input-field" value={form.venue} onChange={(e) => updateField("venue", e.target.value)} required disabled={loading} />
          </AlignedFormField>
          <AlignedFormField label="City" htmlFor="city" required>
            <input id="city" className="input input-bordered input-field" value={form.city} onChange={(e) => updateField("city", e.target.value)} required disabled={loading} />
          </AlignedFormField>
          <AlignedFormField label="State" htmlFor="state" required>
            <input id="state" className="input input-bordered input-field" value={form.state} onChange={(e) => updateField("state", e.target.value)} required disabled={loading} />
          </AlignedFormField>
          <AlignedFormField label="Concert date" htmlFor="concert_date" required>
            <input id="concert_date" type="date" className="input input-bordered input-field" value={form.concert_date} onChange={(e) => updateField("concert_date", e.target.value)} required disabled={loading} />
          </AlignedFormField>
          <AlignedFormField label="Distance (mi)" htmlFor="distance_from_home" hint="Miles from your home to the venue.">
            <input id="distance_from_home" type="number" min="0" step="0.1" className="input input-bordered input-field" value={form.distance_from_home} onChange={(e) => updateField("distance_from_home", e.target.value)} disabled={loading} />
          </AlignedFormField>
          <AlignedFormField label="Hours at event" htmlFor="hours_at_event" required hint="Used to calculate cost per hour.">
            <input id="hours_at_event" type="number" min="0.5" step="0.5" className="input input-bordered input-field" value={form.hours_at_event} onChange={(e) => updateField("hours_at_event", e.target.value)} required disabled={loading} />
          </AlignedFormField>
          <AlignedFormField label="Notes" htmlFor="notes">
            <textarea id="notes" className="textarea textarea-bordered w-full rounded-xl" rows={3} value={form.notes} onChange={(e) => updateField("notes", e.target.value)} placeholder="Optional memories, setlist highlights, etc." disabled={loading} />
          </AlignedFormField>
        </div>
      </section>

      <div className="collapse collapse-arrow card-elevated md:collapse-open">
        <input type="checkbox" className="md:hidden" defaultChecked />
        <div className="collapse-title text-section-title font-semibold">Costs</div>
        <div className="collapse-content">
          <p className="text-micro mb-3">Enter amounts in dollars. Leave blank or 0 if not applicable.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            {COST_CATEGORIES.map(({ key, label }) => (
              <AlignedFormField key={key} label={label} htmlFor={key}>
                <input id={key} type="number" min="0" step="0.01" className="input input-bordered input-field" value={form[key as keyof typeof form] as string} onChange={(e) => updateField(key, e.target.value)} disabled={loading} />
              </AlignedFormField>
            ))}
          </div>
          <div className={`rounded-xl bg-primary/10 border border-primary/20 p-4 mt-4 ${totalBump ? "animate-total-bump" : ""}`}>
            <p className="text-sm text-base-content/70">Estimated total cost</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(liveTotal)}</p>
          </div>
        </div>
      </div>

      <div className="collapse collapse-arrow card-elevated md:collapse-open">
        <input type="checkbox" className="md:hidden" defaultChecked />
        <div className="collapse-title text-section-title font-semibold">Fun rating</div>
        <div className="collapse-content space-y-3">
          <p className="text-micro">How much fun was it? 1 = Terrible Time, 10 = Best Time Ever.</p>
          <input type="range" min={1} max={10} step={1} value={form.fun_rating} onChange={(e) => updateField("fun_rating", parseInt(e.target.value, 10))} className="range range-primary w-full" disabled={loading} />
          <div className="flex justify-between text-xs text-base-content/60">
            <span>1 · Terrible Time</span>
            <span className="font-bold text-lg text-primary">{form.fun_rating}</span>
            <span>10 · Best Time Ever</span>
          </div>
        </div>
      </div>

      <Button type="submit" loading={loading} className="hidden md:inline-flex" size="lg">Save concert</Button>
    </form>

    <div className="md:hidden fixed bottom-16 left-0 right-0 z-40 px-4">
      <div className="card-glass p-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-micro">Total</p>
          <p className={`font-bold text-primary ${totalBump ? "animate-total-bump" : ""}`}>{formatCurrency(liveTotal)}</p>
        </div>
        <Button type="submit" loading={loading} size="md" form="add-concert-form">Save</Button>
      </div>
    </div>
  </>
  );
}
