import { moduleContentPaths } from "@/lib/offline-content";

/** Path list the service worker reads before it stores module pages. */
export function GET() {
  return Response.json(
    { paths: moduleContentPaths() },
    {
      headers: {
        "Cache-Control": "no-cache",
      },
    },
  );
}
