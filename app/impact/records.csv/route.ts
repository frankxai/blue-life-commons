import { getAllArtifacts } from "@/lib/content"
import { reviewedCsv } from "@/lib/impact"

export const dynamic = "force-static"

export function GET() {
  return new Response(reviewedCsv(getAllArtifacts()), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="blue-life-field-records.csv"',
    },
  })
}
