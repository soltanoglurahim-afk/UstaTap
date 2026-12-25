import { useQuery } from "@tanstack/react-query";
import { Image, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useToast } from "@/components/toast-context";
import { requestImagesQuery } from "@/lib/queries";
import { IMAGE_TYPES, validateImage } from "@/lib/request-rules";
import { cn } from "@/lib/utils";

export interface TileImage {
  key: string;
  url: string | null;
}

interface ImageTilesProps {
  images: TileImage[];
  onRemove?: (index: number) => void;
  className?: string | undefined;
}

export function ImageTiles({ images, onRemove, className }: ImageTilesProps) {
  if (images.length === 0) return null;

  return (
    <div className={cn("grid grid-cols-3 gap-2 sm:grid-cols-5", className)} aria-label="Şəkillər">
      {images.map((image, index) => (
        <div
          key={image.key}
          className="sample-tile relative grid aspect-square place-items-center rounded-xl border border-border"
        >
          <Picture key={image.url} url={image.url} label={`Şəkil ${index + 1}`} />
          {onRemove ? (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="absolute -right-2 -top-2 grid size-11 place-items-center rounded-full text-foreground focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-2"
              aria-label={`Şəkil ${index + 1}-i sil`}
            >
              <span className="grid size-7 place-items-center rounded-full border border-border bg-surface shadow-card">
                <X className="size-4" aria-hidden="true" />
              </span>
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Picture({ url, label }: { url: string | null; label: string }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) {
    return (
      <>
        <Image className="size-7 text-primary/60" aria-hidden="true" />
        <span className="sr-only">{label} yüklənmədi</span>
      </>
    );
  }
  return (
    <img
      src={url}
      alt={label}
      loading="lazy"
      onError={() => setFailed(true)}
      className="absolute inset-0 size-full rounded-xl object-cover"
    />
  );
}

/** Photos of a request. They are private, so each needs a short-lived link. */
export function RequestImages({ paths, className }: { paths: string[]; className?: string }) {
  const { data } = useQuery(requestImagesQuery(paths));
  return (
    <ImageTiles
      images={data ?? paths.map((path) => ({ key: path, url: null }))}
      className={className}
    />
  );
}

/** Photos the user has picked but not sent yet. */
export function FileTiles({
  files,
  onRemove,
  className,
}: {
  files: File[];
  onRemove: (index: number) => void;
  className?: string;
}) {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => next.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  return (
    <ImageTiles
      images={files.map((file, index) => ({
        key: `${file.name}-${file.lastModified}-${index}`,
        url: urls[index] ?? null,
      }))}
      onRemove={onRemove}
      className={className}
    />
  );
}

export function AddImages({
  room,
  onAdd,
  disabled = false,
  children,
}: {
  /** How many more photos fit. */
  room: number;
  onAdd: (files: File[]) => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const { showError } = useToast();
  if (room <= 0) return null;

  const pick = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    const problem = files.map(validateImage).find(Boolean);
    if (problem) showError(problem);
    else if (files.length > room) showError(`Daha ${room} şəkil əlavə edə bilərsiniz.`);
    const valid = files.filter((file) => !validateImage(file)).slice(0, room);
    if (valid.length > 0) onAdd(valid);
  };

  return (
    <label className="sample-tile grid aspect-square min-h-11 cursor-pointer place-items-center rounded-xl border border-dashed border-primary text-primary transition-colors focus-within:outline-[3px] focus-within:outline-accent hover:bg-primary-tint">
      <span className="flex flex-col items-center gap-1 text-center text-xs font-medium">
        {children}
      </span>
      <input
        type="file"
        multiple
        accept={Object.keys(IMAGE_TYPES).join(",")}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          pick(event.target.files);
          event.target.value = "";
        }}
      />
    </label>
  );
}
