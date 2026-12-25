import { getAllArtifacts } from "@/lib/content"
import { reviewedImpact } from "@/lib/impact"

export const dynamic = "force-static"

export function GET() {
  return Response.json(reviewedImpact(getAllArtifacts()))
}
