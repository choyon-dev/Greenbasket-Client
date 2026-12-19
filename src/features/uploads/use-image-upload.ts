import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';

/** The server checks the real content and the size, and answers with the address of the image. */
export function useImageUpload(onUploaded: (url: string) => void) {
  return useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData();
      body.append('image', file);
      return apiRequest('/admin/uploads/images', {
        method: 'POST',
        body,
        schema: z.object({ url: z.string() }),
      });
    },
    onSuccess: ({ url }) => onUploaded(url),
  });
}
