import { getContent } from "@/lib/content";
import PortfolioClient from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getContent();
  return <PortfolioClient initialContent={content} />;
}
