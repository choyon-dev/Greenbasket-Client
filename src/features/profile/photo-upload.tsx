import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, UserRound } from 'lucide-react';
import { useId } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import {
  currentUserQuery,
  currentUserSchema,
  type CurrentUser,
} from '@/features/session/use-current-user';
import { useStore } from '@/features/store/use-store';
import { apiRequest } from '@/lib/api-client';

interface PhotoUploadProps {
  user: CurrentUser;
  /** Keeps the address field of the form in step with the new picture. */
  onUploaded: (url: string) => void;
}

/** The current picture, and a way to replace it from the computer while uploads are on. */
export function PhotoUpload({ user, onUploaded }: PhotoUploadProps) {
  const { data: store } = useStore();
  const queryClient = useQueryClient();
  const inputId = useId();
  const upload = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append('image', file);
      return apiRequest('/me/photo', { method: 'POST', body, schema: currentUserSchema });
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(currentUserQuery.queryKey, saved);
      if (saved.photoUrl) onUploaded(saved.photoUrl);
    },
  });

  return (
    <div className="flex flex-col gap-3 sm:col-span-2">
      <div className="flex flex-wrap items-center gap-4">
        {user.photoUrl ? (
          <img src={user.photoUrl} alt="" className="size-16 rounded-full object-cover" />
        ) : (
          <span className="grid size-16 place-items-center rounded-full bg-base-200">
            <UserRound aria-hidden="true" className="size-7" />
          </span>
        )}
        {store?.canUploadImages && (
          <>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="peer sr-only"
              disabled={upload.isPending}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) upload.mutate(file);
                event.target.value = '';
              }}
            />
            <label
              htmlFor={inputId}
              className="btn peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
            >
              <ImagePlus aria-hidden="true" className="size-5" />
              {upload.isPending ? 'Uploading…' : 'Upload a picture'}
            </label>
            <span className="text-sm text-base-content/75">JPEG, PNG or WebP, up to 2 MB</span>
          </>
        )}
      </div>
      {upload.error && <ErrorNotice error={upload.error} />}
    </div>
  );
}
