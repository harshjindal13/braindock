import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios";
import { getToken } from "../lib/session";
import { CONTENT_QUERY_KEY } from "../lib/queryKeys";
import { type ContentItem, withContentTypes } from "../lib/content";

export default function useContent() {
  const query = useQuery({
    queryKey: CONTENT_QUERY_KEY,
    queryFn: async () => {
      const content: ContentItem[] = [];
      let offset = 0;
      let nextOffset: number | null = 0;
      while (nextOffset !== null) {
        const response = await api.get<{ content: ContentItem[]; nextOffset: number | null }>("/v1/content", {
          params: { limit: 20, offset }, headers: { Authorization: getToken() ?? "" },
        });
        content.push(...response.data.content);
        nextOffset = response.data.nextOffset;
        if (nextOffset !== null) offset = nextOffset;
      }
      return withContentTypes(content);
    },
    refetchInterval: 10_000,
  });

  return {
    content: query.data ?? [],
    error: query.error,
    isLoading: query.isLoading,
  };
}
