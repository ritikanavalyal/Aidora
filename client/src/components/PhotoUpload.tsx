import { useCallback, useEffect, useRef, useState } from "react";

interface PhotoUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  onError?: (message: string) => void;
}

interface PreviewItem {
  name: string;
  url: string;
}

const PhotoUpload = ({
  files,
  onFilesChange,
  maxFiles = 5,
  maxSizeMB = 5,
  onError
}: PhotoUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<PreviewItem[]>([]);

  useEffect(() => {
    const next = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file)
    }));
    setPreviews(next);

    return () => {
      next.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [files]);

  const validateFiles = (incoming: File[]) => {
    const allowedTypes = ["image/jpeg", "image/png"];
    const valid: File[] = [];

    for (const file of incoming) {
      if (!allowedTypes.includes(file.type)) {
        onError?.("Only JPG or PNG images are allowed.");
        continue;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        onError?.(`Each file must be under ${maxSizeMB}MB.`);
        continue;
      }
      valid.push(file);
    }

    return valid;
  };

  const handleFiles = useCallback(
    (incoming: File[]) => {
      const valid = validateFiles(incoming);
      const merged = [...files, ...valid].slice(0, maxFiles);
      if (merged.length < files.length + valid.length) {
        onError?.(`You can upload up to ${maxFiles} photos.`);
      }
      onFilesChange(merged);
    },
    [files, maxFiles, maxSizeMB, onError, onFilesChange]
  );

  const handleSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    handleFiles(incoming);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const incoming = Array.from(event.dataTransfer.files ?? []);
    handleFiles(incoming);
  };

  const handleRemove = (index: number) => {
    const next = files.filter((_, fileIndex) => fileIndex !== index);
    onFilesChange(next);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-200">
        Photos
      </label>
      <div
        className="flex min-h-[140px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center text-sm text-slate-300"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <p>Drag and drop up to {maxFiles} images</p>
        <p className="mt-1 text-xs text-slate-400">or click to browse</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        multiple
        className="hidden"
        onChange={handleSelect}
      />
      {previews.length === 0 ? (
        <p className="text-xs text-slate-400">No photos selected.</p>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {previews.map((item, index) => (
            <div
              key={item.url}
              className="group relative overflow-hidden rounded-xl border border-slate-800"
            >
              <img
                src={item.url}
                alt={item.name}
                className="h-24 w-full object-cover"
              />
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleRemove(index);
                }}
                className="absolute right-2 top-2 rounded-full bg-slate-950/80 px-2 py-1 text-[10px] text-slate-100 opacity-0 transition group-hover:opacity-100"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
