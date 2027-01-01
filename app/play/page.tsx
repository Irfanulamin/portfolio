import type { Metadata } from "next";
import { BugHunt } from "@/components/bug-hunt";
import { meta } from "@/content";

export const metadata: Metadata = { title: meta.play.title, description: meta.play.description };

export default function Play() {
  return <BugHunt />;
}
