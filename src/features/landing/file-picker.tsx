import { FileText } from 'lucide-react';
import { useState, type DragEvent } from 'react';

type FilePickerProps = {
  file: File | null;
  disabled: boolean;
  onSelect: (file: File) => void;
};

export function FilePicker({ file, disabled, onSelect }: FilePickerProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile && !disabled) onSelect(droppedFile);
  }

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex min-h-24 cursor-pointer items-center gap-4 rounded-lg border-2 border-dashed px-5 py-4 transition-colors hover:border-action has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action has-disabled:cursor-not-allowed has-disabled:opacity-60 ${
        isDragging ? 'border-action bg-desk' : 'border-rule'
      }`}
    >
      <FileText className="size-8 shrink-0 text-action" strokeWidth={1.5} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-lg font-semibold">
          {file ? file.name : 'Arrastra o elige tu CV'}
        </span>
        <span className="block text-sm text-muted">
          {file ? 'Pulsa para cambiarlo' : 'En PDF, hasta 10 MB'}
        </span>
      </span>
      <input
        type="file"
        accept="application/pdf"
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          const selectedFile = event.target.files?.[0];
          if (selectedFile) onSelect(selectedFile);
          event.target.value = '';
        }}
      />
    </label>
  );
}
