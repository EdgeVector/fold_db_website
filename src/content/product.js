import { OPERATION_COMMANDS } from './operations.js';
// Current product facts shared by pages and the generated agent guide.
// A source review describes merged code, not every installed release.
export const PRODUCT = {
  name: 'LastDB',
  stage: 'Alpha',
  platform: 'macOS on Apple Silicon',
  revision: '7ed99964c9e08eff4ea0edac28314228921dea5f',
  reviewed: '1 December 2026',
  reviewedISO: '2026-12-01',
  source: 'https://github.com/EdgeVector/lastdb/blob/7ed99964c9e08eff4ea0edac28314228921dea5f/',
  guide: '/explore/#diagram',
};
export const FACTS = {
  lastseek: 'LastSeek provides semantic search beside LastDB. It is available on the next channel; the live app catalog shows the current release.',
  registry: 'The signed registry lists pinned app releases for the node’s supported app API versions. Installation also checks declared compatibility, publisher identity, and consent. A recorded build is publication provenance, not a requirement to run that exact build.',
  reads: 'Read records by primary or alternate key, read a range under one hash, or list a schema’s primary keys one page at a time. Key listing returns keys, not record fields.',
  writes: 'A record replacement supplies the whole record. For directly permitted writes, local success follows the disk commit; it does not mean cloud upload has finished.',
  sharing: 'Each shared database has a publisher. Members send proposals through an encrypted cloud relay; the publisher’s LastDB checks and accepts them. The publisher must be online to process new proposals.',
  cloud: 'LastDB Cloud is the backup and sharing service built into LastDB. It stores and carries encrypted data. LastDB owns record rules, recovery correctness, and cleanup decisions. This uses a central relay, not a peer-to-peer network.',
};
export const COMMANDS = {
  installReview: OPERATION_COMMANDS.installReview,
  installAccept: OPERATION_COMMANDS.installAccept,
  health: 'curl --fail --silent --show-error --unix-socket ~/.lastdb/data/folddb.sock http://localhost/health',
  versions: 'lastdb status\nlastdb --version\nlastdbd --version',
  lastseek: 'lastdb app install lastseek --channel next\nlastdb app install lastseek --channel next --accept-install',
};
