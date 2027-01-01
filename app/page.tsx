import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { GithubGraph } from "@/components/github-graph";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { SideQuest } from "@/components/side-quest";
import { Tools } from "@/components/tools";

export default function Home() {
  return (
    <main id="home">
      <Hero />
      <Experience />
      <Projects />
      <Tools />
      <GithubGraph />
      <SideQuest />
      <Contact />
    </main>
  );
}
