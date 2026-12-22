import { ImageOff, ImagePlus } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { httpsUrlSchema } from '@/lib/form-schemas';
import { useCan } from '@/features/session/permissions';
import { useImageUpload, useUploadsAvailable } from './use-image-upload';

interface ImagePickerProps {
  label: string;
  onPick: (url: string) => void;
}

/** Says why the computer cannot be used, and who can change that. */
function UploadsOff() {
  const can = useCan();
  return (
    <p className="flex items-start gap-3 rounded-box bg-base-200 px-4 py-3 text-sm">
      <ImageOff aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <span>
        Uploads from your computer are off.{' '}
        {can('integrations.edit') ? (
          <>
            <Link to="/admin/integrations" className="link font-medium">
              Connect Cloudinary
            </Link>{' '}
            to turn them on, or paste an image address below.
          </>
        ) : (
          'Ask the owner to connect Cloudinary, or paste an image address below.'
        )}
      </span>
    </p>
  );
}

/** Adds an image from the computer, or one that is already online. */
export function ImagePicker({ label, onPick }: ImagePickerProps) {
  const upload = useImageUpload(onPick);
  const canUpload = useUploadsAvailable();
  const fileId = useId();
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState<string>();

  function addAddress() {
    const result = httpsUrlSchema.safeParse(address.trim());
    if (!result.success) {
      setAddressError(result.error.issues[0]?.message);
      return;
    }
    onPick(result.data);
    setAddress('');
    setAddressError(undefined);
  }

  return (
    <div className="flex flex-col gap-3">
      {canUpload ? (
        <>
          <input
            id={fileId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="peer sr-only"
            disabled={upload.isPending}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) upload.mutate(file);
              // Allows the same file to be chosen again after a failure.
              event.target.value = '';
            }}
          />
          <label
            htmlFor={fileId}
            className="flex cursor-pointer items-center justify-center gap-3 rounded-box border-2 border-dashed border-base-300 px-4 py-6 text-center transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:bg-base-200"
          >
            <ImagePlus aria-hidden="true" className="size-6 shrink-0" />
            <span>
              <span className="font-medium">{upload.isPending ? 'Uploading…' : label}</span>
              <span className="block text-sm text-base-content/75">
                JPEG, PNG or WebP, up to 2 MB
              </span>
            </span>
          </label>
          {upload.error && <ErrorNotice error={upload.error} />}
        </>
      ) : (
        <UploadsOff />
      )}

      <div className="flex flex-col gap-1.5">
        <div className="join w-full">
          <input
            type="url"
            aria-label="Image address"
            aria-invalid={addressError ? true : undefined}
            placeholder="Or paste an image address"
            className="input join-item w-full"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <button
            type="button"
            className="btn join-item"
            disabled={address.trim() === ''}
            onClick={addAddress}
          >
            Add
          </button>
        </div>
        {addressError && <p className="text-sm font-medium text-error">{addressError}</p>}
      </div>
    </div>
  );
}

interface SingleImageFieldProps {
  label: string;
  hint?: string;
  pickLabel?: string;
  /** The background on which visitors will see the image. */
  surface?: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

/** One optional image, such as a logo. */
export function SingleImageField({
  label,
  hint,
  pickLabel = 'Choose an image',
  surface = 'bg-base-200',
  value,
  onChange,
}: SingleImageFieldProps) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 font-medium">{label}</legend>
      {hint && <p className="mb-1.5 text-sm text-base-content/75">{hint}</p>}
      {value ? (
        <div className="flex items-center gap-4">
          <img src={value} alt="" className={`size-20 rounded-box object-contain ${surface}`} />
          <button type="button" className="btn" onClick={() => onChange(null)}>
            Remove image
          </button>
        </div>
      ) : (
        <ImagePicker label={pickLabel} onPick={onChange} />
      )}
    </fieldset>
  );
}
