import { useInfiniteQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Page } from '@/lib/types'

/** İmleç tabanlı listeler: "Daha fazla" ile sonraki sayfa çekilir. */
export function usePaged<T>(
  path: string,
  params: Record<string, string | undefined> = {},
  refetchInterval?: number,
) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value),
  )
  return useInfiniteQuery({
    queryKey: [path, clean],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      (
        await api.get<Page<T>>(path, {
          params: { ...clean, before: pageParam },
        })
      ).data,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    refetchInterval,
  })
}
