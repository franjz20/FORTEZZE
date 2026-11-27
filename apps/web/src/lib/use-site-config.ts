'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import type { SiteConfig } from './types';

export function useSiteConfig() {
  return useQuery({
    queryKey: ['site-config'],
    queryFn: () => api.get<SiteConfig>('/config'),
    staleTime: Infinity,
  });
}
