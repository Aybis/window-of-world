import { getLesson } from "@/db/lessons/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const realm = params.get("realm");
  const slug = params.get("slug");
  if (!realm || !slug) return Response.json({ error: "realm and slug are required" }, { status: 400 });
  const lesson = await getLesson(realm, slug);
  return lesson ? Response.json({ lesson }) : Response.json({ error: "No lesson" }, { status: 404 });
}
