// Workers static assets answer a Range request with 200 and the whole file, and
// Safari does not play video from a server that does that.
// https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim())
  // Several ranges or a malformed one: HTTP lets a server ignore the header.
  if (!match || (!match[1] && !match[2])) return null
  if (!match[1]) {
    const suffix = Number(match[2])
    return { start: suffix ? Math.max(size - suffix, 0) : size, end: size - 1 }
  }
  const start = Number(match[1])
  const end = match[2] ? Number(match[2]) : size - 1
  if (match[2] && end < start) return null
  return { start, end: Math.min(end, size - 1) }
}

function slice(start, end) {
  let position = 0
  return new TransformStream({
    transform(chunk, controller) {
      const from = Math.max(start - position, 0)
      const to = end + 1 - position
      if (from < chunk.length) controller.enqueue(chunk.subarray(from, to))
      position += chunk.length
      if (position > end) controller.terminate()
    },
  })
}

// `response` is the full asset. It already carries the headers in cloudflare/_headers.
export function withRange(request, response, size) {
  if (response.status !== 200) return response
  const headers = new Headers(response.headers)
  headers.set("Accept-Ranges", "bytes")

  const header = request.method === "GET" && request.headers.get("Range")
  const ifRange = request.headers.get("If-Range")
  const range =
    header && (!ifRange || ifRange === headers.get("ETag")) ? parseRange(header, size) : null
  if (!range) return new Response(response.body, { headers })

  if (range.start >= size) {
    response.body.cancel()
    headers.delete("Content-Type")
    headers.delete("ETag")
    headers.set("Content-Range", `bytes */${size}`)
    return new Response(null, { status: 416, headers })
  }

  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`)
  const body = response.body
    .pipeThrough(slice(range.start, range.end))
    // Workers sets Content-Length from this stream, and only from this stream.
    .pipeThrough(new FixedLengthStream(range.end - range.start + 1))
  return new Response(body, { status: 206, headers })
}
