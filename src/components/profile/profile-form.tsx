"use client";

import { useState } from "react";
import { Eye, EyeOff, Upload, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface ProfileFormData {
  id?: string;
  profileLabel: string;
  fullName: string;
  designation: string;
  companyName: string;
  department: string;
  profileImage: string;
  companyLogo: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  companyUrl: string;
  address: string;
  city: string;
  state: string;
  country: string;
  bio: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  twitterX: string;
}

interface ProfileFormProps {
  initialData: ProfileFormData;
  initialVisibility: Record<string, boolean>;
}

function VisibilityToggle({
  field,
  visible,
  onToggle,
}: {
  field: string;
  visible: boolean;
  onToggle: (field: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(field)}
      className="inline-flex items-center gap-1 rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
      title={visible ? "Visible on public profile" : "Hidden on public profile"}
    >
      {visible ? (
        <>
          <Eye className="h-3 w-3 text-accent" />
          <span>Public</span>
        </>
      ) : (
        <>
          <EyeOff className="h-3 w-3" />
          <span>Private</span>
        </>
      )}
    </button>
  );
}

export function ProfileForm({
  initialData,
  initialVisibility,
}: ProfileFormProps) {
  const [form, setForm] = useState<ProfileFormData>(initialData);
  const [visibility, setVisibility] =
    useState<Record<string, boolean>>(initialVisibility);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"avatar" | "logo" | null>(null);

  function updateField<K extends keyof ProfileFormData>(
    key: K,
    value: ProfileFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleVisibility(field: string) {
    setVisibility((prev) => ({ ...prev, [field]: !(prev[field] ?? true) }));
  }

  async function compressImageForUpload(
    file: File,
    kind: "avatar" | "logo"
  ): Promise<File> {
    if (file.type === "image/svg+xml") {
      return file;
    }

    const bitmap = await createImageBitmap(file);
    try {
      const maxDim = 800;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const targetW = Math.max(1, Math.round(bitmap.width * scale));
      const targetH = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.drawImage(bitmap, 0, 0, targetW, targetH);

      const preferPng = kind === "logo" && file.type === "image/png";
      const outType = preferPng ? "image/png" : "image/jpeg";
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outType, preferPng ? undefined : 0.85)
      );
      if (!blob) return file;

      // If PNG logo is still > 900KB, re-encode as WebP/JPEG to stay well under Vercel limits
      if (preferPng && blob.size > 900 * 1024) {
        const webpBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/webp", 0.88)
        );
        if (webpBlob && webpBlob.size < blob.size) {
          return new File([webpBlob], file.name.replace(/\.[^.]+$/, ".webp"), {
            type: "image/webp",
          });
        }
      }

      const ext = outType === "image/png" ? "png" : "jpg";
      return new File([blob], file.name.replace(/\.[^.]+$/, `.${ext}`), {
        type: outType,
      });
    } finally {
      bitmap.close();
    }
  }

  async function handleImageUpload(
    file: File | undefined,
    kind: "avatar" | "logo"
  ) {
    if (!file) return;
    setUploading(kind);
    try {
      const preparedFile = await compressImageForUpload(file, kind).catch(
        () => file
      );
      if (preparedFile.size > 2 * 1024 * 1024) {
        throw new Error("Image must be 2 MB or smaller.");
      }

      const fd = new FormData();
      fd.append("file", preparedFile);
      fd.append("kind", kind);

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const isJson = res.headers
        .get("content-type")
        ?.includes("application/json");
      const data = isJson ? await res.json() : null;
      if (!res.ok) {
        if (res.status === 413) {
          throw new Error("Image is too large for upload. Please try a smaller file.");
        }
        throw new Error(data?.error ?? `Upload failed (${res.status})`);
      }

      if (kind === "avatar") {
        updateField("profileImage", data.url);
      } else {
        updateField("companyLogo", data.url);
      }
      toast.success(
        kind === "avatar" ? "Profile photo uploaded" : "Company logo uploaded"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, visibility }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save profile");
      }
      if (data.profile?.id) {
        updateField("id", data.profile.id);
      }
      toast.success("Profile saved. Published QR cards now reflect these updates.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic & Media */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basic Information &amp; Media</CardTitle>
          <CardDescription>
            Core identity shown on your digital visiting card and physical card
            templates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Profile Photo */}
            <div className="flex items-center gap-4 rounded-lg border border-border bg-background p-3">
              {form.profileImage ? (
                <img
                  src={form.profileImage}
                  alt="Profile preview"
                  className="h-14 w-14 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-sm font-bold text-foreground">
                  {form.fullName?.slice(0, 2).toUpperCase() || "AS"}
                </div>
              )}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-foreground">
                  Profile Photo
                </p>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium hover:bg-secondary">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading === "avatar" ? "Uploading..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], "avatar")
                      }
                    />
                  </label>
                  {form.profileImage && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => updateField("profileImage", "")}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Company Logo */}
            <div className="flex items-center gap-4 rounded-lg border border-border bg-background p-3">
              {form.companyLogo ? (
                <img
                  src={form.companyLogo}
                  alt="Company logo preview"
                  className="h-14 w-14 rounded-lg object-contain border border-border bg-card p-1"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-secondary text-xs font-bold text-muted-foreground">
                  LOGO
                </div>
              )}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-foreground">
                  Company Logo
                </p>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium hover:bg-secondary">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading === "logo" ? "Uploading..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], "logo")
                      }
                    />
                  </label>
                  {form.companyLogo && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => updateField("companyLogo", "")}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Full Name *
              </label>
              <Input
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Designation / Role
              </label>
              <Input
                placeholder="Enter your role or designation"
                value={form.designation}
                onChange={(e) => updateField("designation", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Company Name
              </label>
              <Input
                placeholder="Enter your company name"
                value={form.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Department
              </label>
              <Input
                placeholder="Enter your department"
                value={form.department}
                onChange={(e) => updateField("department", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Professional Description (Bio)
              </label>
              <VisibilityToggle
                field="bio"
                visible={visibility.bio ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Enter a short bio about yourself"
              value={form.bio}
              onChange={(e) => updateField("bio", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Contact & Websites */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact &amp; Websites</CardTitle>
          <CardDescription>
            Toggle which contact channels appear publicly when someone scans
            your QR code.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Phone Number
              </label>
              <VisibilityToggle
                field="phone"
                visible={visibility.phone ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <Input
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                WhatsApp Number
              </label>
              <VisibilityToggle
                field="whatsapp"
                visible={visibility.whatsapp ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <Input
              placeholder="Enter your WhatsApp number"
              value={form.whatsapp}
              onChange={(e) => updateField("whatsapp", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Public Email
              </label>
              <VisibilityToggle
                field="email"
                visible={visibility.email ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <Input
              type="email"
              placeholder="Enter your email address"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Personal Website
              </label>
              <VisibilityToggle
                field="website"
                visible={visibility.website ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <Input
              placeholder="Enter your website URL"
              value={form.website}
              onChange={(e) => updateField("website", e.target.value)}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Company Website
              </label>
              <VisibilityToggle
                field="companyUrl"
                visible={visibility.companyUrl ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <Input
              placeholder="Enter your company URL"
              value={form.companyUrl}
              onChange={(e) => updateField("companyUrl", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Location & Socials */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Location &amp; Social Media</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Office / Business Address
              </span>
              <VisibilityToggle
                field="address"
                visible={visibility.address ?? true}
                onToggle={toggleVisibility}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                placeholder="Enter your street address"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="sm:col-span-2"
              />
              <Input
                placeholder="Enter your city"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              />
              <Input
                placeholder="Enter your state"
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
              />
              <Input
                placeholder="Enter your country"
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            {(
              [
                ["linkedin", "LinkedIn URL", "Enter your LinkedIn URL"],
                ["instagram", "Instagram URL", "Enter your Instagram URL"],
                ["facebook", "Facebook URL", "Enter your Facebook URL"],
                ["twitterX", "X (Twitter) URL", "Enter your X (Twitter) URL"],
              ] as const
            ).map(([key, label, placeholder]) => (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    {label}
                  </label>
                  <VisibilityToggle
                    field={key}
                    visible={visibility[key] ?? true}
                    onToggle={toggleVisibility}
                  />
                </div>
                <Input
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Profile Changes"}
        </Button>
      </div>
    </form>
  );
}

