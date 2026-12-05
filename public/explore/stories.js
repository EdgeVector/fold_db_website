/* Learning paths. Detailed limits and pinned sources stay in GUIDE parts. */
window.GUIDE_STORIES = [
  {
    id: 'save', title: 'Save a change', summary: 'Follow a permitted direct write to local success, then cloud delivery.',
    steps: [
      { layer: 'apps', title: 'Ask for a complete change',
        text: 'A photo app reads a record and its revision. It sends the complete edited record and the revision it expects. Fields omitted from this replacement are not preserved, even if another app declared them. LastDB derives its declared alternate keys from the record fields.',
        why: 'The revision prevents an old edit from silently replacing newer data.', part: 'conditions' },
      { layer: 'engine', title: 'Check the record rules',
        text: 'This story follows an owner’s write or a member’s Write grant. LastDB checks the schema and expected revision, then prepares the record and its alternate entries together. A Submit grant follows the proposal story instead.',
        why: 'An invalid or stale change must fail before it becomes the current record.', part: 'app-api' },
      { layer: 'disk', title: 'Commit the prepared change',
        text: 'Storage writes the complete change in order. Prepared writes are private until the disk commit finishes. New attachment bytes are saved before the record points to them.',
        why: 'Readers need a complete committed state, including its file references.', part: 'flush' },
      { layer: 'memory', title: 'Publish the new state and acknowledge it',
        text: 'The matching memory state becomes current before local success returns. On macOS, a power cut can still lose recent bytes in the drive cache before a full flush.',
        why: 'Success confirms the local commit and memory publication. It does not confirm a cloud copy.', part: 'snapshot-commit' },
      { layer: 'sync', title: 'Send saved changes separately',
        text: 'Each local write gets a replay stamp. When capture is enabled, the writer also signs it into its own stream. The worker later sends saved entries and encrypted files to the relay.',
        why: 'Cloud delivery has its own progress and failures. The local acknowledgement does not wait for it.', part: 'automatic-backup' }
    ]
  },
  {
    id: 'read', title: 'Read a record', summary: 'Follow a known key through memory and disk.',
    steps: [
      { layer: 'apps', title: 'Name the data you need',
        text: 'The app sends the database, schema, and a known key. It can batch several keyed reads in one request.',
        why: 'A key identifies the record without filtering every record in the database.', part: 'key' },
      { layer: 'interface', title: 'Check access',
        text: 'LastDB checks the app’s permission and the selected database’s readiness. A refused or unavailable read returns an error. If its native key is still filling, the read waits up to ten seconds total, then reports that work if unfinished.',
        why: 'An access failure must not be presented as an absent record.', part: 'app-grant' },
      { layer: 'memory', title: 'Use a coherent local view',
        text: 'The read captures matching memory and disk state. It reuses a warm record when available; otherwise it fetches the missing key from that storage view.',
        why: 'A concurrent write must not make one read combine mismatched states.', part: 'core-state' },
      { layer: 'disk', title: 'Return the record or confirmed absence',
        text: 'On a cache miss, storage checks committed logged values and run files. LastDB returns the whole record, or reports that the key is absent in the local view. A record read includes base64 inline-file bytes when present. It does not fetch a missing record from the cloud on demand.',
        why: 'Background sync and local keyed reads have separate jobs.', part: 'query-replies' }
    ]
  },
  {
    id: 'share', title: 'Propose a shared change', summary: 'Follow a Submit grant: a member proposes, the publisher decides, and LastDB carries the result.',
    steps: [
      { layer: 'apps', title: 'Show the member’s access',
        text: 'The publisher gives this member time-limited Submit access. Read only permits reading; Write permits direct changes. People helps the owner manage contacts and access requests.',
        why: 'The app makes permissions understandable; signed grants establish them.', part: 'named-members' },
      { layer: 'sync', title: 'Check before sending',
        text: 'The same write call checks this node’s permissions. For this Submit member, LastDB checks its role, the creator, and expected state locally. A passing request queues one file-free proposal and returns pending.',
        why: 'A change that already fails the record rule can be refused without waiting for the publisher.', part: 'record-change' },
      { layer: 'engine', title: 'Let the publisher check it',
        text: 'The publisher’s LastDB runs the same record rule against its own record and the signed role. A concurrent change can still cause refusal. Only its signed acceptance makes the change count.',
        why: 'The database owns the decision about what becomes shared data.', part: 'publisher-intake' },
      { layer: 'exemem', title: 'Carry the signed result',
        text: 'The relay stores and routes the encrypted entries under its access rules. Each receiving LastDB verifies and applies accepted changes locally.',
        why: 'LastDB Cloud moves encrypted data. LastDB interprets and accepts record changes.', part: 'local-approval' }
    ]
  },
  {
    id: 'recover', title: 'Recover a database', summary: 'Start from a checkpoint, then follow later signed changes.',
    steps: [
      { layer: 'sync', title: 'Choose the recovery source',
        text: 'Fresh-home restore uses the owner’s recovery phrase, a relay, and a new destination. Without an explicit relay or environment, it uses the saved relay or defaults to PROD. It always restores the default database; repeat --database with an owned database ID to restore another. A received database needs its publisher-supplied read key.',
        why: 'Recovery needs the right identity and keys before it can trust stored bytes.', part: 'restore' },
      { layer: 'disk', title: 'Verify the newest checkpoint',
        text: 'Fresh-home restore checks the newest snapshot, manifest, and files before installing them. An installation failure returns an error; there is no older-checkpoint fallback. A joining database adopts a snapshot if the relay has one.',
        why: 'A checkpoint provides a consistent starting point and covered stream positions.', part: 'personal-snapshot' },
      { layer: 'engine', title: 'Replay later changes',
        text: 'Verify and decrypt entries after the covered positions. Save accepted records and replay progress together, applying the record ordering rules.',
        why: 'Arrival order alone must not choose which field or attachment wins.', part: 'write-order' },
      { layer: 'interface', title: 'Check what is ready',
        text: 'A joining database verifies its birth and installs an available snapshot before serving. It stays unavailable if adoption fails. If no snapshot exists, it still adopts the verified birth. Native key fills resume from saved work. Each read reports unfinished key work rather than presenting it as complete.',
        why: 'An open database and a completed recovery are different claims.', part: 'node-status' }
    ]
  }
];
