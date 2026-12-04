import { HEALTH } from './apiExamples.js';

// Current product facts shared by pages and the generated agent guide.
// A source review describes merged code, not every installed release.
export const PRODUCT = {
  name: 'LastDB',
  stage: 'Alpha',
  platform: 'macOS on Apple Silicon',
  revision: '5eb6a3a63e6bc3a1b59691c563a770905f7fcb5e',
  reviewed: '3 December 2026',
  reviewedISO: '2026-12-03',
  source: 'https://github.com/EdgeVector/lastdb/blob/5eb6a3a63e6bc3a1b59691c563a770905f7fcb5e/',
  guide: '/explore/#diagram',
};
export const FACTS = {
  lastseek: 'LastSeek provides semantic search beside LastDB. It is available on the next channel; the live app catalog shows the current release.',
  registry: 'The signed registry lists pinned app releases for the node’s supported app API versions. Installation also checks declared compatibility, publisher identity, and consent. A recorded build is publication provenance, not a requirement to run that exact build.',
  schemas: 'Apps declare the fields they use. LastDB combines compatible declarations under one schema name, retaining omitted fields. This changes definitions only: record replacement still requires every field the caller wants to keep.',
  reads: 'Read records by primary or alternate key, read a range under one hash, or list a schema’s primary keys one page at a time. Key listing returns keys, not record fields.',
  writes: 'A record replacement supplies the whole record. For directly permitted writes, local success follows the disk commit; it does not mean cloud upload has finished.',
  sharing: 'Read grants permit reading, Submit grants permit publisher-reviewed proposals, and Write grants permit direct changes on the member’s signed stream. The publisher owns grants, snapshots, and cleanup.',
  cloud: 'LastDB Cloud is the backup and sharing service built into LastDB. It stores and carries encrypted data. LastDB owns record rules, recovery correctness, and cleanup decisions. This uses a central relay, not a peer-to-peer network.',
};
export const COMMANDS = {
  health: HEALTH,
  versions: 'lastdb status\nlastdb --version\nlastdbd --version',
  lastseek: 'lastdb app install lastseek --channel next\nlastdb app install lastseek --channel next --accept-install',
};
