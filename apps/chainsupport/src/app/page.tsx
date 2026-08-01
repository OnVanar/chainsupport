import { verifiedFact } from '@vanar/genesis-core';
import { ChainSupportExperience } from '@/components/ChainSupportExperience';

export default function Home() {
  const officialSite = verifiedFact('official-site');
  const announcementArchive = verifiedFact('announcement-archive');

  if (!officialSite?.value || !announcementArchive?.value) {
    throw new Error('ChainSupport requires verified official source identifiers.');
  }

  return (
    <ChainSupportExperience
      officialSite={officialSite.value}
      announcementArchive={announcementArchive.value}
      lastVerified={officialSite.updatedAt}
    />
  );
}
