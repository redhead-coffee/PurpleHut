import ToolWorkspace from "@/components/tool-workspace";

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ToolWorkspace slug={slug} />;
}
