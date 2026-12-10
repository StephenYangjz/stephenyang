import PersonalHero from '@/components/PersonalHero';
import NextPage from '@/components/NextPage';
import Section from '@/components/Section';
import PhotoPlates from '@/components/PhotoPlates';
import { ReadingList } from '@/components/Personal';
import { pages } from '@/website.config';
import MiscellaneousMd from '@/data/home/Miscellaneous.mdx';

export const metadata = {
  title: pages.personal.title,
  description: pages.personal.note,
};

export default function Page() {
  return (
    <main>
      <PersonalHero />

      {/* The photographs continue the hero: each plate slides up over the
          one before, the first over the hero itself. */}
      <PhotoPlates />

      {/* Rides up over the last photograph — none of them is ever faded out */}
      <div className="content-sheet">
        <div className="shell flex flex-col gap-24 md:gap-28">
          <Section id="reading" label={pages.personal.readingLabel}>
            <ReadingList />
          </Section>

          <Section id="misc" label={pages.personal.elsewhereLabel}>
            <div className="prose-body max-w-[64ch]">
              <MiscellaneousMd />
            </div>
          </Section>
        </div>

        <div className="shell pb-16">
          <NextPage />
        </div>
      </div>
    </main>
  );
}
