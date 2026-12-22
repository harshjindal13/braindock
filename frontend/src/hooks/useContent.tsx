import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios";
import { getToken } from "../lib/session";
import { CONTENT_QUERY_KEY } from "../lib/queryKeys";
import { type ContentItem, withContentTypes } from "../lib/content";
import { loadAllPages } from "../lib/pagination";

type ContentPage = { content: ContentItem[]; nextOffset: number | null };

export default function useContent() {
  const query = useQuery({
    queryKey: CONTENT_QUERY_KEY,
    // React Query aborts `signal` when the query is cancelled or its last
    // observer unmounts, which stops the page loop and the request in flight.
    queryFn: async ({ signal }) => {
      const pages = await loadAllPages<ContentPage>(
        async (offset) => {
          const response = await api.get<ContentPage>("/v1/content", {
            params: { limit: 20, offset },
            headers: { Authorization: getToken() ?? "" },
            signal,
          });
          if (!Array.isArray(response.data?.content)) {
            throw new Error("The library response is invalid.");
          }
          return response.data;
        },
        { signal },
      );
      return withContentTypes(pages.flatMap((page) => page.content));
    },
    refetchInterval: 10_000,
  });

  return {
    content: query.data ?? [],
    error: query.error,
    isLoading: query.isLoading,
  };
}
