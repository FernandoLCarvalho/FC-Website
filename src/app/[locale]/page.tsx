import MainSection from "@components/home";
import { createPageMetadata } from "@/utils/metadata/createPageMetadata";

export const generateMetadata = createPageMetadata("HOME");

export default function HomePage() {
  return <MainSection />;
}
