import { useMutation, useQuery } from '@tanstack/react-query';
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

/** Whether an image service is connected. Until the answer arrives, uploads are offered. */
export function useUploadsAvailable(): boolean {
  const { data } = useQuery({
    queryKey: ['upload-status'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/uploads/status', {
        schema: z.object({ isAvailable: z.boolean() }),
        signal,
      }),
    staleTime: 60_000,
  });
  return data?.isAvailable ?? true;
}
