import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios";
import { getToken } from "../lib/session";
import { CONTENT_QUERY_KEY } from "../lib/queryKeys";
import { type ContentItem, withContentTypes } from "../lib/content";

export default function useContent() {
  const query = useQuery({
    queryKey: CONTENT_QUERY_KEY,
    queryFn: async () => {
      const response = await api.get<{ content: ContentItem[] }>(
        "/v1/content",
        {
          headers: {
            Authorization: getToken() ?? "",
          },
        },
      );

      return withContentTypes(response.data.content);
    },
    refetchInterval: 10_000,
  });

  return {
    content: query.data ?? [],
    error: query.error,
    isLoading: query.isLoading,
  };
}
