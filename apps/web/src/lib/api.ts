export function notImplementedJson(surface: string) {
  return Response.json(
    {
      ok: false,
      status: 501,
      surface,
      message: "This surface is intentionally out of scope for the skill pages phase.",
    },
    { status: 501 },
  );
}
