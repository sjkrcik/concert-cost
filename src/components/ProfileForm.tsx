"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MUSIC_GENRES } from "@/lib/genres";
import type { ProfileRow } from "@/lib/types";
import { AlignedFormField } from "./AlignedFormField";
import { HomeAddressField } from "./HomeAddressField";
import { AlertBanner } from "./ui/AlertBanner";
import { Button } from "./ui/Button";
import { useToast } from "./ui/Toast";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

type Props = {
  userId: string;
  email: string;
  initial: ProfileRow | null;
};

export function ProfileForm({ userId, email, initial }: Props) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [favoriteGenre, setFavoriteGenre] = useState(
    initial?.favorite_genre ?? ""
  );
  const [homeAddress, setHomeAddress] = useState(initial?.home_address ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.profile_image_url ?? "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const displayImage = previewUrl || imageUrl;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPEG, PNG, WebP, or GIF).");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    setError(null);
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function uploadAvatar(file: File): Promise<string | null> {
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
      ? ext === "jpeg"
        ? "jpg"
        : ext
      : "jpg";
    const path = `${userId}/avatar.${safeExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type });

    if (uploadError) {
      setError(uploadError.message);
      return null;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return `${data.publicUrl}?t=${Date.now()}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let nextImageUrl = imageUrl;

    if (pendingFile) {
      const uploaded = await uploadAvatar(pendingFile);
      if (!uploaded) {
        setLoading(false);
        return;
      }
      nextImageUrl = uploaded;
      setImageUrl(uploaded);
      setPendingFile(null);
    }

    const supabase = createClient();
    const { error: saveError } = await supabase.from("profiles").upsert({
      id: userId,
      profile_image_url: nextImageUrl || null,
      favorite_genre: favoriteGenre.trim() || null,
      home_address: homeAddress.trim() || null,
    });

    setLoading(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    showToast("Profile saved!");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl page-enter">
      {error && (
        <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />
      )}

      <section className="card-elevated">
        <div className="card-body space-y-6">
          <div>
            <h2 className="text-section-title">Profile picture</h2>
            <p className="text-micro mt-1">
              Signed in as <span className="font-medium">{email}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-28 w-28 rounded-full overflow-hidden bg-base-200 ring-4 ring-primary/20 shrink-0">
              {displayImage ? (
                <Image
                  src={displayImage}
                  alt="Your profile"
                  fill
                  className="object-cover"
                  sizes="112px"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-base-content/40">
                  <User className="h-14 w-14" />
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 items-center sm:items-start">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleFileChange}
                disabled={loading}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={loading}
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="h-4 w-4" />
                {displayImage ? "Change photo" : "Upload photo"}
              </Button>
              <p className="text-micro text-center sm:text-left">
                JPEG, PNG, WebP, or GIF · max 5 MB
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="card-elevated overflow-visible">
        <div className="card-body space-y-3 overflow-visible">
          <h2 className="text-section-title">About you</h2>
          <AlignedFormField
            label="Favorite genre"
            htmlFor="favorite_genre"
            hint="Pick the genre you listen to most."
          >
            <select
              id="favorite_genre"
              className="select select-bordered w-full rounded-xl"
              value={favoriteGenre}
              onChange={(e) => setFavoriteGenre(e.target.value)}
              disabled={loading}
            >
              <option value="">Choose a genre</option>
              {MUSIC_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </AlignedFormField>
          <HomeAddressField
            value={homeAddress}
            onChange={setHomeAddress}
            disabled={loading}
          />
        </div>
      </section>

      <Button type="submit" loading={loading} size="lg">
        Save profile
      </Button>
    </form>
  );
}
