import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { heroSlideSchema } from './home-content-api';

const homePageSchema = z.object({ heroSlides: z.array(heroSlideSchema).min(1) });

/** The home page as the store arranged it. */
export function useHomePage() {
  return useQuery({
    queryKey: ['home'],
    queryFn: ({ signal }) => apiRequest('/home', { schema: homePageSchema, signal }),
  });
}
