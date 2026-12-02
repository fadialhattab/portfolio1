import { createFileRoute } from "@tanstack/react-router";
import { fetchDriveMediaResponse } from "@/lib/drive.server";

export const Route = createFileRoute("/api/drive-media/$fileId")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const url = new URL(request.url);
        const mode = url.searchParams.get("mode") ?? "thumb";
        return fetchDriveMediaResponse(params.fileId, mode);
      },
    },
  },
});