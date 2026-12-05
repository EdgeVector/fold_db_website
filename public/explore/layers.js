/* Explanation layers and shared contracts; not a source-module inventory. */
window.GUIDE_LAYERS = {
  "root": "system",
  "nodes": [
    {
      "id": "system",
      "title": "Whole system",
      "summary": "Apps ask for data. LastDB saves and checks it on your device. LastDB Cloud carries encrypted data between devices.",
      "why": "Start here to see which work stays on the device and which work crosses the cloud boundary.",
      "children": [
        "apps",
        "lastdb",
        "exemem"
      ],
      "parts": [],
      "inputs": [],
      "outputs": [],
      "guarantees": [],
      "contracts": []
    },
    {
      "id": "apps",
      "title": "Apps",
      "summary": "Apps turn what you want to do into requests for data and changes.",
      "why": "This layer shows what a caller may request and how app code and people-facing tools are managed.",
      "children": [
        "people",
        "app-lifecycle"
      ],
      "parts": [
        "app"
      ],
      "inputs": [
        {
          "from": "lastdb",
          "text": "Declared schemas, keyed request results, and permission decisions."
        }
      ],
      "outputs": [
        {
          "to": "lastdb",
          "text": "Requests that name a schema and its declared keys."
        }
      ],
      "guarantees": [
        "An installed app uses its declared interface and registered schema grant.",
        "App removal can remove local access while keeping the app's schemas and records."
      ],
      "contracts": [
        "app-access",
        "keyed-data",
        "publisher-sharing"
      ],
      "how": [
        "Choose an app and its declared schemas.",
        "Use the TypeScript SDK, blocking Rust client, or HTTP API with declared keys. All use the same access contract."
      ]
    },
    {
      "id": "people",
      "title": "People and sharing choices",
      "summary": "People choose a shared database, invite participants, and review what their app can do.",
      "why": "Human choices describe intent; the publisher and LastDB still enforce the signed rules.",
      "children": [],
      "parts": [
        "share-messages",
        "open-read-link",
        "social-app",
        "sharing-requests",
        "social-circles",
        "social-setup"
      ],
      "inputs": [
        {
          "from": "lastdb",
          "text": "A shareable database identity and the access choices the publisher supports."
        }
      ],
      "outputs": [
        {
          "to": "lastdb",
          "text": "A user-approved share request or a link request for a limited read."
        }
      ],
      "guarantees": [
        "Consent codes are sensitive inputs and are not database permission grants by themselves.",
        "A public read link does not authorize writes."
      ],
      "contracts": [
        "publisher-sharing",
        "app-access"
      ],
      "how": [
        "Choose the database and role to share.",
        "Send the invitation or consent request through the sharing app.",
        "Let the publisher and LastDB enforce the resulting grant."
      ]
    },
    {
      "id": "app-lifecycle",
      "title": "App lifecycle",
      "summary": "Signed catalogs select compatible app versions; managed install, update, and rollback control local app files and grants.",
      "why": "App code changes need a separate path from changes to database records.",
      "children": [],
      "parts": [
        "app-registry",
        "app-list-cache",
        "app-compatibility",
        "managed-app-install",
        "app-remove",
        "app-updates",
        "app-rollback",
        "app-publish",
        "app-publish-rules",
        "manifest-schemas",
        "app-withdraw"
      ],
      "inputs": [
        {
          "from": "apps",
          "text": "A publisher-signed listing, pinned source commit, and owner acceptance when its publisher changes."
        },
        {
          "from": "lastdb",
          "text": "The running app API version and any schema definitions already installed locally."
        }
      ],
      "outputs": [
        {
          "to": "apps",
          "text": "An active app version, command links, and its registered schema access."
        }
      ],
      "guarantees": [
        "Activation checks publisher signatures, API compatibility, and declared schemas.",
        "Publication signs explicit dependencies and schema IDs from the manifest. Installation checks the signed definitions and whether the node can accept them.",
        "An installed app keeps its publisher key until the owner accepts the exact replacement key. Automatic updates cannot accept it.",
        "Rollback restores app files and links; it does not reverse database writes or other install effects.",
        "Install plans respect app exclusions through dependencies and recheck current catalog eligibility before activation."
      ],
      "contracts": [
        "app-access"
      ],
      "how": [
        "Publish the manifest’s dependencies and schema IDs with its source commit, then verify the signed release and publisher.",
        "Resolve the dependency plan, review any required consent, then recheck catalogs before activation and access registration.",
        "Use a retained version for rollback if checks fail."
      ]
    },
    {
      "id": "lastdb",
      "title": "LastDB",
      "summary": "LastDB checks requests, saves records locally, and syncs accepted changes between devices.",
      "why": "LastDB owns record meaning, local durability, retention decisions, and the rules for accepting shared changes.",
      "children": [
        "interface",
        "engine",
        "storage",
        "sync"
      ],
      "parts": [
        "node",
        "node-status",
        "request-stats",
        "request-history",
        "socket-workers",
        "private-diagnostics",
        "fault-reporting",
        "storage-reports",
        "stable-release",
        "node-release-lists",
        "node-updater",
        "node-service-ownership"
      ],
      "inputs": [
        {
          "from": "apps",
          "text": "Keyed requests under a registered app grant."
        },
        {
          "from": "exemem",
          "text": "Encrypted streams, snapshots, and service responses."
        }
      ],
      "outputs": [
        {
          "to": "apps",
          "text": "Read results, write acknowledgements, and status."
        },
        {
          "to": "exemem",
          "text": "Signed, encrypted changes and requested file transfers."
        }
      ],
      "guarantees": [
        "LastDB defines what reads and writes mean and decides when local or cloud data can be removed.",
        "LastDB Cloud does not inspect record content or decide database retention."
      ],
      "contracts": [
        "keyed-data",
        "local-ack",
        "encrypted-transport",
        "publisher-sharing",
        "recovery-cleanup"
      ],
      "how": [
        "Receive a keyed request or encrypted sync object.",
        "Route it through interface, engine, storage, or sync rules.",
        "Return a result or a precise refusal."
      ]
    },
    {
      "id": "interface",
      "title": "App interface",
      "summary": "The owner socket and app API route schema declarations, keyed reads, and writes to a selected database.",
      "why": "A clear request boundary keeps app permissions and key semantics visible before engine work begins.",
      "children": [],
      "parts": [
        "query-replies",
        "canonical-vocabulary",
        "local-schema-declaration",
        "schema-advice",
        "app-access",
        "record-change",
        "app-grant",
        "app-api",
        "app-databases"
      ],
      "inputs": [
        {
          "from": "apps",
          "text": "A request, app identity, database selection, and declared key."
        }
      ],
      "outputs": [
        {
          "to": "engine",
          "text": "A validated keyed read, full-record mutation, or schema declaration."
        },
        {
          "to": "apps",
          "text": "Read results, an applied write, a pending proposal, or a refusal."
        },
        {
          "to": "sharing",
          "text": "A member change for local rule checking before proposal submission."
        }
      ],
      "guarantees": [
        "Normal reads use declared keys or ranges. A separate keys-only listing returns primary keys; field-value filtering is not supported.",
        "A grant limits app access to declared schemas and operations.",
        "A write returns applied for a local record commit, pending for a queued proposal, or an error. These outcomes have different meanings."
      ],
      "contracts": [
        "keyed-data",
        "app-access",
        "local-ack",
        "publisher-sharing"
      ],
      "how": [
        "Check app identity, schema grant, and request shape.",
        "Select the database. A bound app launch accepts only its bound database. Read the local store, or use its permissions to choose a direct write, a proposal, or a refusal.",
        "Return the result only after its required operation completes."
      ]
    },
    {
      "id": "engine",
      "title": "Record engine",
      "summary": "The engine applies schema-owned values, key rules, complete record mutations, and lifecycle policy.",
      "why": "These rules define what a record means regardless of where its bytes currently reside.",
      "children": [
        "schemas-records",
        "keys",
        "changes-deletion"
      ],
      "parts": [],
      "inputs": [
        {
          "from": "interface",
          "text": "A validated key or complete mutation with expected revision and attachment markers."
        },
        {
          "from": "sync",
          "text": "A signed incoming entry eligible for local verification."
        }
      ],
      "outputs": [
        {
          "to": "storage",
          "text": "A complete record value, key entries, and file ownership changes."
        },
        {
          "to": "sync",
          "text": "An accepted local mutation or a verification result."
        }
      ],
      "guarantees": [
        "One schema owns each record value; reusing a field definition does not share values across schemas.",
        "A record mutation uses its primary key and updates its declared alternate entries as one operation.",
        "Retention and deletion preserve attachment and replay dependencies until LastDB can safely retire them."
      ],
      "contracts": [
        "keyed-data",
        "publisher-sharing",
        "recovery-cleanup"
      ],
      "how": [
        "Resolve the schema and record key.",
        "Check the complete mutation, expected state, and attachment ownership.",
        "Commit accepted changes through storage; report accepted or refused replay to sync."
      ]
    },
    {
      "id": "schemas-records",
      "title": "Schemas and records",
      "summary": "Compatible app declarations combine into one schema. Each schema owns its records and attachment references.",
      "why": "Separating definitions from record values prevents shared field names from implying shared data.",
      "children": [],
      "parts": [
        "database",
        "schema",
        "field",
        "record",
        "record-authorship",
        "field-reuse",
        "file-blob",
        "local-file-reference",
        "inline-file",
        "record-value",
        "record-metadata"
      ],
      "inputs": [
        {
          "from": "interface",
          "text": "An app’s field declaration or a complete record mutation."
        },
        {
          "from": "storage",
          "text": "A stored record value and its attachment markers."
        }
      ],
      "outputs": [
        {
          "to": "storage",
          "text": "Schema-owned record values and attachment ownership updates."
        }
      ],
      "guarantees": [
        "A schema owns its record values even when another schema reuses the same field definition.",
        "Schema declarations preserve omitted fields; record replacements do not.",
        "A record keeps one metadata block and explicit attachment markers."
      ],
      "contracts": [
        "keyed-data",
        "recovery-cleanup"
      ],
      "how": [
        "Combine compatible field declarations under one schema name; preserve fields omitted by a declaration.",
        "Read or replace the complete record value.",
        "Track its metadata and attachment markers."
      ]
    },
    {
      "id": "keys",
      "title": "Keys",
      "summary": "Primary keys and alternate keys provide declared routes to the same records.",
      "why": "Key rules let callers choose a known address and avoid scans by arbitrary field values.",
      "children": [],
      "parts": [
        "key",
        "alternate-keys",
        "compound-keys",
        "lookup-key-derivation",
        "hash-protection",
        "range-protection",
        "schema-conversion"
      ],
      "inputs": [
        {
          "from": "interface",
          "text": "A declared primary key, alternate key, or range request."
        },
        {
          "from": "engine",
          "text": "Typed record fields and schema marks for computed keys."
        }
      ],
      "outputs": [
        {
          "to": "storage",
          "text": "A canonical record address and computed marked-field entries."
        }
      ],
      "guarantees": [
        "Alternate keys address records in the same schema.",
        "LastDB computes marked-field keys with each record write.",
        "A changed computed key fills from existing records. Reads wait for that key; other ready keys remain available."
      ],
      "contracts": [
        "keyed-data"
      ],
      "how": [
        "Declare the primary key. Mark fields for alternate lookup or sorted reads.",
        "Read through a ready key; retain the returned primary key for mutations."
      ]
    },
    {
      "id": "changes-deletion",
      "title": "Changes and deletion",
      "summary": "Complete changes, retention, deletion, and replay checks govern record lifecycle.",
      "why": "Lifecycle rules coordinate data changes with expiry, shared proposals, and attachment dependencies.",
      "children": [],
      "parts": [
        "expiry-progress",
        "expiry-tracking",
        "schema-removal",
        "record-file-lifetime",
        "delete-purge",
        "ttl",
        "restore-checks",
        "file-dependencies",
        "record-delete",
        "record-home",
        "conditions",
        "write-order"
      ],
      "inputs": [
        {
          "from": "interface",
          "text": "A complete conditional mutation or a retention policy."
        },
        {
          "from": "sync",
          "text": "A signed entry with an expected record state and order."
        }
      ],
      "outputs": [
        {
          "to": "storage",
          "text": "The accepted record change, deletion marker, and attachment lifetime updates."
        },
        {
          "to": "sync",
          "text": "A verified replay or proposal decision result."
        }
      ],
      "guarantees": [
        "A conditional mutation must match the expected record state.",
        "Retention cannot retire files still needed by accepted records or recovery.",
        "Expiry visits each open database where this node may write directly. Received replicas replay the publisher’s deletions."
      ],
      "contracts": [
        "keyed-data",
        "publisher-sharing",
        "recovery-cleanup"
      ],
      "how": [
        "Check expected record state and writer rules.",
        "Apply lifecycle or expiry policy with attachment dependencies.",
        "Keep replay and recovery requirements before retiring data."
      ]
    },
    {
      "id": "storage",
      "title": "Local storage",
      "summary": "Storage keeps current values in memory and committed state in encrypted files on disk.",
      "why": "Separating the warm set from disk state explains read speed, acknowledgement, and crash recovery.",
      "children": [
        "memory",
        "disk"
      ],
      "parts": [],
      "inputs": [
        {
          "from": "engine",
          "text": "Record values, keys, and file ownership updates."
        }
      ],
      "outputs": [
        {
          "to": "engine",
          "text": "A keyed value from the selected read view."
        },
        {
          "to": "sync",
          "text": "Durable signed entries and snapshot inputs."
        }
      ],
      "guarantees": [
        "A successful local write follows the storage commit and memory publication path.",
        "Local storage encryption and cloud transport encryption are separate protections."
      ],
      "contracts": [
        "local-ack",
        "recovery-cleanup"
      ],
      "how": [
        "Read a held warm record or fetch it from disk.",
        "Commit prepared writes to disk, then publish them to memory.",
        "Provide committed state and file dependencies to sync."
      ]
    },
    {
      "id": "memory",
      "title": "Memory",
      "summary": "The warm set holds fetched records within a byte limit and tracks active readers and recent use.",
      "why": "Memory is a cache of complete records, not the database's only copy or a process-wide memory cap.",
      "children": [
        "warm-set",
        "read-views",
        "prepared-writes"
      ],
      "parts": [],
      "inputs": [
        {
          "from": "disk",
          "text": "A decoded record fetched by key and committed writes published for reads."
        }
      ],
      "outputs": [
        {
          "to": "interface",
          "text": "A record held for the caller’s read."
        },
        {
          "to": "disk",
          "text": "Missing keys to fetch from the storage version chosen when this read began."
        }
      ],
      "guarantees": [
        "A fetch brings one keyed record into the warm set, not every record in its schema.",
        "Purge removes least-recently-used eligible records and skips records that a call still holds.",
        "Removing a cached record releases memory; it does not change the saved disk record."
      ],
      "contracts": [
        "keyed-data",
        "local-ack"
      ],
      "how": [
        "Fetch a record on a cache miss.",
        "Hold it while callers use it and track recent access.",
        "Purge eligible least-recently-used records from memory."
      ]
    },
    {
      "id": "warm-set",
      "title": "Record cache",
      "summary": "Fetched records remain in memory under a byte limit, with recent-use and active-hold tracking.",
      "why": "The warm set is the record cache that speeds later reads while leaving disk as the durable store.",
      "children": [],
      "parts": [
        "core-state",
        "warm-set",
        "recency",
        "holds",
        "memory-budget"
      ],
      "inputs": [
        {
          "from": "disk",
          "text": "A record fetched on a cache miss."
        }
      ],
      "outputs": [
        {
          "to": "interface",
          "text": "A complete cached record held for the caller."
        }
      ],
      "guarantees": [
        "A fetch brings one record into the warm set.",
        "The purge skips a record that a call still holds."
      ],
      "contracts": [
        "keyed-data",
        "local-ack"
      ],
      "how": [
        "Fetch one record by key.",
        "Mark it recent when used.",
        "Purge it from memory only after active calls release it."
      ]
    },
    {
      "id": "read-views",
      "title": "Read views",
      "summary": "A read captures consistent local state, then follows a key or a bounded range.",
      "why": "A stable view makes each read consistent while allowing bounded range requests.",
      "children": [],
      "parts": [
        "read-metadata",
        "read-view",
        "range-pages",
        "range-context"
      ],
      "inputs": [
        {
          "from": "interface",
          "text": "A key or a paged range request."
        },
        {
          "from": "disk",
          "text": "The captured disk view and candidate keys."
        }
      ],
      "outputs": [
        {
          "to": "interface",
          "text": "Records from the captured view, or addresses for a keys-only listing."
        }
      ],
      "guarantees": [
        "A range read keeps the declared key order and bounds.",
        "A keys-only listing returns primary keys rather than full records."
      ],
      "contracts": [
        "keyed-data"
      ],
      "how": [
        "Capture matching memory and disk state.",
        "Resolve the requested keys or bounded range.",
        "Return records, or only their addresses when keys_only is requested."
      ]
    },
    {
      "id": "prepared-writes",
      "title": "Prepared writes",
      "summary": "A write prepares its record data and can reuse a record already loaded in the current write path.",
      "why": "Prepared write state connects mutation validation with the disk commit and memory publication steps.",
      "children": [],
      "parts": [
        "accepted-writes",
        "write-read-reuse"
      ],
      "inputs": [
        {
          "from": "engine",
          "text": "A validated complete record mutation."
        }
      ],
      "outputs": [
        {
          "to": "disk",
          "text": "Prepared bytes and indexes for the ordered commit."
        },
        {
          "to": "warm-set",
          "text": "The committed value after publication."
        }
      ],
      "guarantees": [
        "Prepared data is not exposed as a successful write before the commit path completes."
      ],
      "contracts": [
        "local-ack"
      ],
      "how": [
        "Validate a complete mutation.",
        "Prepare record bytes and key entries for commit.",
        "Publish the value only after the commit path completes."
      ]
    },
    {
      "id": "disk",
      "title": "Disk",
      "summary": "Disk files hold the committed record state, ordered run data, local log, and separately managed attachment bytes.",
      "why": "The file layout supports recovery and compaction while primary keys remain stable.",
      "children": [
        "commit-path",
        "data-files",
        "compaction",
        "attachments"
      ],
      "parts": [],
      "inputs": [
        {
          "from": "memory",
          "text": "Prepared record updates and read holds."
        },
        {
          "from": "engine",
          "text": "Stable key and record ownership rules."
        }
      ],
      "outputs": [
        {
          "to": "memory",
          "text": "A keyed record from a captured read view."
        },
        {
          "to": "sync",
          "text": "Committed local state and snapshot material."
        }
      ],
      "guarantees": [
        "A local ack follows the disk commit and publication to memory.",
        "Compaction can rewrite files without changing a record's primary key.",
        "On macOS, a sudden power cut can still lose recent writes held only in the drive cache."
      ],
      "contracts": [
        "keyed-data",
        "local-ack",
        "recovery-cleanup"
      ],
      "how": [
        "Commit ordered updates and capture read views.",
        "Resolve keys through data files.",
        "Compact files and attachments when their holds and dependencies allow."
      ]
    },
    {
      "id": "commit-path",
      "title": "Commit path",
      "summary": "The commit path orders writes, records current disk state, and publishes a completed write to memory.",
      "why": "This path defines when LastDB can acknowledge a local write and how readers observe committed state.",
      "children": [],
      "parts": [
        "flush",
        "write-queue",
        "disk-root",
        "snapshot-commit",
        "disk-holds",
        "space-reservation",
        "commit-log",
        "logged-memory",
        "run-seal",
        "home-creation",
        "format-writer"
      ],
      "inputs": [
        {
          "from": "prepared-writes",
          "text": "Prepared record bytes and index updates."
        }
      ],
      "outputs": [
        {
          "to": "warm-set",
          "text": "Committed record values ready to publish for reads."
        },
        {
          "to": "sync",
          "text": "Signed spool entries saved with captured changes in the same native commit."
        }
      ],
      "guarantees": [
        "The acknowledgement follows the disk commit and memory publication sequence."
      ],
      "contracts": [
        "local-ack",
        "recovery-cleanup"
      ],
      "how": [
        "Prepare the ordered disk update.",
        "Commit it and publish the resulting value to memory.",
        "Return the local acknowledgement after those steps."
      ]
    },
    {
      "id": "data-files",
      "title": "Data files",
      "summary": "Ordered data files store record values, key entries, and separate blob-home references.",
      "why": "The file layout maps stable logical keys to bytes without making file identity the record identity.",
      "children": [],
      "parts": [
        "run-home",
        "alternate-format",
        "run-files",
        "alternate-entries",
        "run-values",
        "run-lookup",
        "run-encryption"
      ],
      "inputs": [
        {
          "from": "commit-path",
          "text": "Committed file generations and their key metadata."
        },
        {
          "from": "engine",
          "text": "Canonical primary and alternate key rules."
        }
      ],
      "outputs": [
        {
          "to": "read-views",
          "text": "A captured view that can resolve requested keys."
        }
      ],
      "guarantees": [
        "Disk files can change while a record's primary key stays the same."
      ],
      "contracts": [
        "keyed-data",
        "recovery-cleanup"
      ],
      "how": [
        "Write record values and key entries into files.",
        "Capture file generations for readers.",
        "Resolve requested keys against those files."
      ]
    },
    {
      "id": "compaction",
      "title": "Compaction",
      "summary": "Compaction rewrites run files and removes obsolete bytes under read and snapshot holds.",
      "why": "Compaction reclaims local file space while preserving the current record state and active readers.",
      "children": [],
      "parts": [
        "run-base",
        "stale-byte-count",
        "run-merge",
        "disk-cleanup"
      ],
      "inputs": [
        {
          "from": "data-files",
          "text": "Current runs, obsolete byte counts, and held file generations."
        }
      ],
      "outputs": [
        {
          "to": "data-files",
          "text": "A compacted file set with the same live key/value state."
        }
      ],
      "guarantees": [
        "Compaction does not change primary keys or record meaning.",
        "A held read or snapshot can delay removal of an old file."
      ],
      "contracts": [
        "keyed-data",
        "recovery-cleanup"
      ],
      "how": [
        "Measure obsolete bytes and identify live runs.",
        "Merge the runs while preserving live records.",
        "Retire replaced files after readers and snapshots release them."
      ]
    },
    {
      "id": "attachments",
      "title": "Attachments",
      "summary": "Blob bytes use a separate local file home and follow record ownership and deletion rules.",
      "why": "Keeping large file bytes separate lets record values remain bounded and lets cleanup respect live references.",
      "children": [],
      "parts": [
        "run-blob-home",
        "file-delete-recovery",
        "file-encryption"
      ],
      "inputs": [
        {
          "from": "engine",
          "text": "Attachment markers and ownership changes."
        }
      ],
      "outputs": [
        {
          "to": "sync",
          "text": "Required file dependencies for backup or sharing."
        },
        {
          "to": "compaction",
          "text": "Files eligible for removal after ownership and holds clear."
        }
      ],
      "guarantees": [
        "A record's attachment lifetime is separate from its inline record value.",
        "Interrupted deletion is recovered before a file is treated as fully removed."
      ],
      "contracts": [
        "recovery-cleanup"
      ],
      "how": [
        "Store blob bytes in their separate file home.",
        "Track the record markers and file dependencies.",
        "Remove bytes only after ownership and recovery holds clear."
      ]
    },
    {
      "id": "sync",
      "title": "Sync & recovery",
      "summary": "LastDB signs and encrypts local changes, exchanges database streams, verifies incoming entries, and manages recovery snapshots.",
      "why": "Sync transports proposed bytes; LastDB remains responsible for verifying and applying them.",
      "children": [
        "connection",
        "signed-streams",
        "sharing",
        "recovery"
      ],
      "parts": [],
      "inputs": [
        {
          "from": "storage",
          "text": "Committed spool entries, file dependencies, and snapshot state."
        },
        {
          "from": "exemem",
          "text": "Encrypted stream heads, entries, and file bytes."
        }
      ],
      "outputs": [
        {
          "to": "exemem",
          "text": "Signed encrypted entries, snapshots, and required file transfers."
        },
        {
          "to": "engine",
          "text": "Entries that pass identity, grant, order, and record-rule checks."
        }
      ],
      "guarantees": [
        "A relay receipt confirms upload of entries; it does not prove every device received them.",
        "A per-database HTTP 426 upgrade_required pauses sync for that database until the daemon restarts or its relay URL changes. Its saved changes stay queued, and other databases continue syncing.",
        "Other failures use increasing delays for that database. Success clears its failure streak; other databases continue syncing.",
        "Only the publisher can read and settle pending member proposals.",
        "LastDB verifies incoming changes and applies accepted values under the publisher's authority."
      ],
      "contracts": [
        "local-ack",
        "encrypted-transport",
        "publisher-sharing",
        "recovery-cleanup"
      ],
      "how": [
        "Capture eligible signed changes and files.",
        "Exchange streams and verify incoming entries.",
        "Apply accepted changes and manage snapshots under LastDB rules."
      ]
    },
    {
      "id": "connection",
      "title": "Connection",
      "summary": "Database identity, saved credentials, and relay readiness determine which cloud path a device can use.",
      "why": "A connected account is distinct from database identity and does not prove that a backup is current.",
      "children": [],
      "parts": [
        "manual-cloud-connection",
        "saved-cloud-credentials",
        "cloud-cutover",
        "personal-identity",
        "restored-account",
        "cloud-usage",
        "owner-device-sync"
      ],
      "inputs": [
        {
          "from": "exemem",
          "text": "Account authorization and relay readiness results."
        }
      ],
      "outputs": [
        {
          "to": "signed-streams",
          "text": "A database identity and usable relay connection."
        },
        {
          "to": "interface",
          "text": "Connection and sync status."
        }
      ],
      "guarantees": [
        "Saved credentials alone do not prove that cloud sync is ready.",
        "Database identity remains separate from the account used to access cloud services."
      ],
      "contracts": [
        "encrypted-transport",
        "recovery-cleanup"
      ],
      "how": [
        "Set up the cloud account connection.",
        "Resolve the database identity and relay readiness.",
        "Check status before relying on cloud sync or recovery."
      ]
    },
    {
      "id": "signed-streams",
      "title": "Signed streams",
      "summary": "LastDB stamps local writes, captures signed entries, encrypts content, and sends or receives ordered database streams.",
      "why": "Signed stream entries let LastDB check authorship, order, and content before applying remote changes.",
      "children": [],
      "parts": [
        "accepted-stream",
        "local-sync-stamp",
        "personal-progress",
        "signed-schema",
        "owned-write-mirror",
        "automatic-backup",
        "recovery-chain",
        "frontier",
        "personal-sync",
        "log-segments",
        "cloud-files",
        "byte-backup-client",
        "blob-transfers",
        "sealed-payload",
        "backup-transport",
        "change-feed"
      ],
      "inputs": [
        {
          "from": "storage",
          "text": "Committed local changes and required file dependencies."
        },
        {
          "from": "connection",
          "text": "A database identity and usable relay connection."
        },
        {
          "from": "relay",
          "text": "Signed encrypted stream entries and file objects."
        }
      ],
      "outputs": [
        {
          "to": "relay",
          "text": "Signed encrypted entries and requested file objects."
        },
        {
          "to": "engine",
          "text": "Verified entries ready for local replay."
        }
      ],
      "guarantees": [
        "LastDB checks signatures and stream order before replay.",
        "Every local write gets a replay stamp; capture adds a signed entry to that writer’s own stream.",
        "A successful upload receipt does not prove another device applied the entry."
      ],
      "contracts": [
        "local-ack",
        "encrypted-transport",
        "publisher-sharing",
        "recovery-cleanup"
      ],
      "how": [
        "Capture and sign eligible local changes.",
        "Encrypt and upload entries and dependent files.",
        "Verify signatures and order before replaying downloaded entries."
      ]
    },
    {
      "id": "sharing",
      "title": "Sharing",
      "summary": "Signed grants decide whether a member reads, proposes a change, or writes directly.",
      "why": "The same grant rules connect app permissions, local writes, signed streams, and relay access.",
      "children": [],
      "parts": [
        "member-publish",
        "share-spec",
        "member-write-rules",
        "named-members",
        "unified-mutation-log",
        "publisher-intake",
        "submission-status",
        "share-cache",
        "guest-record-read",
        "named-recovery",
        "local-approval",
        "grant-renewal"
      ],
      "inputs": [
        {
          "from": "people",
          "text": "A chosen participant and requested role."
        },
        {
          "from": "signed-streams",
          "text": "Signed birth, grants, direct entries, and proposals."
        },
        {
          "from": "interface",
          "text": "A requested member change and the record state it expects."
        }
      ],
      "outputs": [
        {
          "to": "signed-streams",
          "text": "Signed grants, authorized direct entries, or publisher proposal decisions."
        },
        {
          "to": "engine",
          "text": "An authorized direct change or an accepted proposal mutation."
        }
      ],
      "guarantees": [
        "Read permits reading. Submit permits proposals. Write permits direct changes and attachment uploads.",
        "The publisher checks each proposal against its signed authorization and current record.",
        "A direct writer commits the record and signed entry together. Other devices receive it through sync.",
        "Only the publisher manages grants, publishes snapshots, and directs cloud cleanup."
      ],
      "contracts": [
        "publisher-sharing",
        "keyed-data",
        "recovery-cleanup"
      ],
      "how": [
        "Read the member’s strongest active grant; public access can grant Read only.",
        "For Submit, check the record creator and expected state before signing a file-free proposal.",
        "Have the publisher accept or decline the proposal against its own record.",
        "For Write, commit and sign directly on the member’s stream."
      ]
    },
    {
      "id": "recovery",
      "title": "Recovery",
      "summary": "Snapshots and their covered stream positions let LastDB restore a database and guide later cleanup.",
      "why": "Recovery checks tie cloud retention to a verified database state rather than to transport success alone.",
      "children": [],
      "parts": [
        "snapshot-cut",
        "restore",
        "prod-recovery",
        "personal-snapshot",
        "snapshot-status",
        "cloud-reclaim"
      ],
      "inputs": [
        {
          "from": "disk",
          "text": "Committed records, alternate entries, saved key-fill work, stream progress, and attachments."
        },
        {
          "from": "relay",
          "text": "A selected snapshot and retained stream/file objects."
        }
      ],
      "outputs": [
        {
          "to": "storage",
          "text": "A verified snapshot state and replay point for recovery."
        },
        {
          "to": "relay",
          "text": "Cleanup instructions for objects LastDB proves are covered."
        },
        {
          "to": "sharing",
          "text": "Recovered signed grants that determine this node’s sharing permissions."
        }
      ],
      "guarantees": [
        "LastDB verifies snapshot identity and covered positions before using them for recovery.",
        "LastDB decides which data recovery still needs.",
        "Native snapshots preserve alternate entries and unfinished key-fill work together."
      ],
      "contracts": [
        "recovery-cleanup",
        "encrypted-transport",
        "keyed-data",
        "publisher-sharing"
      ],
      "how": [
        "Select and verify the snapshot and its covered positions.",
        "Restore the snapshot and replay required later entries.",
        "Ask for cleanup only after LastDB confirms coverage."
      ]
    },
    {
      "id": "exemem",
      "title": "LastDB Cloud",
      "summary": "LastDB Cloud stores and carries encrypted data, checks service access, and follows LastDB’s cleanup instructions.",
      "why": "The service can manage transport and account state without learning or interpreting database contents.",
      "children": [
        "relay",
        "access",
        "payments"
      ],
      "parts": [],
      "inputs": [
        {
          "from": "lastdb",
          "text": "Encrypted uploads, account requests, and explicit cleanup instructions."
        }
      ],
      "outputs": [
        {
          "to": "lastdb",
          "text": "Encrypted downloads, receipts, eligibility results, and cleanup outcomes."
        }
      ],
      "guarantees": [
        "LastDB Cloud does not decrypt database payloads or decide which records are obsolete.",
        "Database retention and backup correctness remain LastDB decisions."
      ],
      "contracts": [
        "encrypted-transport",
        "publisher-sharing",
        "recovery-cleanup"
      ],
      "how": [
        "Check account eligibility and route opaque encrypted objects.",
        "Return receipts, data, and service status to LastDB.",
        "Follow LastDB's exact cleanup instructions."
      ]
    },
    {
      "id": "relay",
      "title": "Encrypted relay",
      "summary": "The relay stores and returns opaque encrypted stream and file objects addressed by the sync protocol.",
      "why": "A storage relay needs to route bytes and enforce protocol ownership without interpreting records.",
      "children": [],
      "parts": [
        "cloud-destinations",
        "relay-trim"
      ],
      "inputs": [
        {
          "from": "sync",
          "text": "Encrypted, signed stream entries, snapshot objects, and attachment objects."
        }
      ],
      "outputs": [
        {
          "to": "sync",
          "text": "Stored objects, stream heads, upload receipts, and requested ciphertext."
        }
      ],
      "guarantees": [
        "The relay cannot decide whether a record change is valid.",
        "Relay cleanup follows signed coverage and cleanup instructions from LastDB."
      ],
      "contracts": [
        "encrypted-transport",
        "recovery-cleanup",
        "publisher-sharing"
      ],
      "how": [
        "Accept encrypted objects addressed by the sync protocol.",
        "Store and return the requested objects and stream heads.",
        "Delete covered objects only under LastDB's cleanup instructions."
      ]
    },
    {
      "id": "access",
      "title": "Cloud access",
      "summary": "Account and grant services decide whether a caller may use a cloud capability.",
      "why": "Account eligibility and database content have different owners and different trust boundaries.",
      "children": [],
      "parts": [
        "cloud-access"
      ],
      "inputs": [
        {
          "from": "lastdb",
          "text": "An authenticated account or capability request."
        }
      ],
      "outputs": [
        {
          "to": "lastdb",
          "text": "An access decision and scoped service authorization."
        }
      ],
      "guarantees": [
        "Access control does not grant authority to read or settle an encrypted proposal."
      ],
      "contracts": [
        "encrypted-transport",
        "publisher-sharing"
      ],
      "how": [
        "Authenticate the account or capability request.",
        "Check cloud-service eligibility.",
        "Return a scoped access decision without reading database content."
      ]
    },
    {
      "id": "payments",
      "title": "Payments and developer accounts",
      "summary": "Account services manage payment eligibility and developer credentials outside database content.",
      "why": "Billing state can gate service use without changing record ownership or database permissions.",
      "children": [],
      "parts": [
        "account-payments"
      ],
      "inputs": [
        {
          "from": "apps",
          "text": "An account or service eligibility request."
        }
      ],
      "outputs": [
        {
          "to": "apps",
          "text": "Payment or developer account status."
        }
      ],
      "guarantees": [
        "Payment state does not change who owns records or who can approve shared changes."
      ],
      "contracts": [
        "encrypted-transport"
      ],
      "how": [
        "Check payment or developer account state.",
        "Return eligibility to the calling app or service.",
        "Leave database ownership and record permissions to LastDB."
      ]
    }
  ],
  "contracts": [
    {
      "id": "keyed-data",
      "title": "Keyed data ownership",
      "summary": "A schema owns records and values; callers address records through declared keys.",
      "participants": [
        {
          "layer": "apps",
          "role": "Choose a declared key and request a record."
        },
        {
          "layer": "interface",
          "role": "Check request shape and access."
        },
        {
          "layer": "engine",
          "role": "Enforce schema, key, and record semantics."
        },
        {
          "layer": "memory",
          "role": "Cache fetched records."
        },
        {
          "layer": "disk",
          "role": "Store committed values and key entries."
        },
        {
          "layer": "recovery",
          "role": "Restore native key entries and resume unfinished fills."
        }
      ],
      "guarantees": [
        "A primary key identifies a record; alternate keys address that same record.",
        "Field-definition reuse does not share record values across schemas.",
        "Computed key entries follow the current record fields in the same transaction, including replay."
      ],
      "limits": [
        "A schema declaration is not a record patch. Record replacements must include every field the caller wants to keep.",
        "There is no arbitrary field-value scan.",
        "A paged schema key listing returns keys, not full records.",
        "A native key fill waits up to ten seconds on a read, then returns a filling error. Repair derives entries from marked fields."
      ],
      "how": [
        "Declare the fields an app uses. LastDB reconciles them with the installed schema and preserves compatible fields from other declarations.",
        "Read by key; use a range under a known hash when needed.",
        "Use the returned primary key for a mutation."
      ],
      "parts": [
        "database",
        "schema",
        "local-schema-declaration",
        "key",
        "alternate-keys",
        "record",
        "record-value",
        "field-reuse",
        "query-replies",
        "alternate-entries",
        "schema-conversion",
        "personal-snapshot"
      ]
    },
    {
      "id": "local-ack",
      "title": "Local write acknowledgement",
      "summary": "An applied write follows a record commit to disk and publication to memory.",
      "participants": [
        {
          "layer": "interface",
          "role": "Return success only after the write result is available."
        },
        {
          "layer": "memory",
          "role": "Publish committed values for reads."
        },
        {
          "layer": "disk",
          "role": "Commit the ordered write state."
        },
        {
          "layer": "sync",
          "role": "Capture eligible changes for later upload."
        }
      ],
      "guarantees": [
        "A local ack means LastDB completed its disk commit path before success."
      ],
      "limits": [
        "A pending proposal receipt does not mean that a record changed. Follow its publisher decision separately.",
        "An ack is not a cloud receipt.",
        "A client may split work into several calls. Earlier accepted batches remain when a later batch fails.",
        "A timeout leaves a write outcome unknown; read the records before deciding whether to send it again.",
        "On macOS, a power cut can lose recent writes still held in the drive cache."
      ],
      "how": [
        "Commit the write to disk.",
        "Publish its value to memory.",
        "Return the local acknowledgement; upload follows separately."
      ],
      "parts": [
        "flush",
        "write-queue",
        "disk-root",
        "core-state",
        "accepted-stream",
        "local-sync-stamp",
        "app-api",
        "submission-status"
      ]
    },
    {
      "id": "encrypted-transport",
      "title": "Encrypted transport",
      "summary": "LastDB protects database content before LastDB Cloud routes it through cloud services.",
      "participants": [
        {
          "layer": "sync",
          "role": "Seal payloads, sign entries, and verify received data."
        },
        {
          "layer": "relay",
          "role": "Store and route opaque encrypted objects under protocol access rules."
        },
        {
          "layer": "access",
          "role": "Check account and service eligibility without interpreting record contents."
        }
      ],
      "guarantees": [
        "LastDB Cloud does not decrypt or interpret database records.",
        "Account and payment checks do not change database ownership."
      ],
      "limits": [
        "Transport success does not mean a remote device applied the data.",
        "Cloud availability and account eligibility remain service dependencies."
      ],
      "how": [
        "LastDB seals entry payloads and signs device streams. Native snapshot files keep their existing storage encryption.",
        "LastDB Cloud stores ciphertext and reports transfer results.",
        "LastDB verifies signatures and decrypts received data before applying it."
      ],
      "parts": [
        "run-encryption",
        "file-encryption",
        "sealed-payload",
        "backup-transport",
        "cloud-access",
        "account-payments",
        "byte-backup-client"
      ]
    },
    {
      "id": "publisher-sharing",
      "title": "Shared write authority",
      "summary": "Publisher-signed grants authorize reading, proposals, and direct writes across apps, storage, and the relay.",
      "participants": [
        {
          "layer": "apps",
          "role": "Show whether a change applied locally, is pending publisher review, or was refused."
        },
        {
          "layer": "interface",
          "role": "Use the node’s permissions to route the same write call to a direct commit, a proposal, or a refusal."
        },
        {
          "layer": "sharing",
          "role": "Use signed grants to authorize direct member changes or publisher-reviewed proposals."
        },
        {
          "layer": "relay",
          "role": "Gate current transport access, then store and carry encrypted entries without approving record content."
        },
        {
          "layer": "engine",
          "role": "Verify and apply publisher-authorized changes using record ordering rules."
        },
        {
          "layer": "recovery",
          "role": "Restore signed grants with the database history; no separate sharing spec is needed."
        }
      ],
      "guarantees": [
        "Read, Submit, and Write grants apply to the same kind of database. Creation has no write-mode selector.",
        "Submit members propose changes. The publisher checks the cited grant and current record before accepting them.",
        "Write members commit and sign directly on their own streams. Read members cannot write.",
        "Grants, snapshots, and cloud cleanup remain the publisher’s responsibility."
      ],
      "limits": [
        "A public any grant permits Read only. A later weaker grant does not cancel a stronger grant still in force.",
        "A Submit member may create records and propose changes to records it created.",
        "Proposals carry one mutation and no attachments. Direct writes use the normal batch and attachment limits.",
        "Local applied does not mean relay upload or delivery to another device. Pending does not mean publisher acceptance.",
        "Grant expiry does not erase downloaded records. A share link carries a key but grants no permission.",
        "Merged node behavior and a deployed relay’s support are separate facts."
      ],
      "how": [
        "Read the signed birth and grants held by this node.",
        "Route a permitted write to a direct commit for Write or a proposal for Submit.",
        "A direct writer commits the record and signed entry together. Receivers verify its authority and replay it.",
        "For proposals, the publisher checks the historical grant and current record, then signs acceptance or refusal."
      ],
      "parts": [
        "named-members",
        "member-write-rules",
        "publisher-intake",
        "submission-status",
        "member-publish",
        "unified-mutation-log",
        "grant-renewal",
        "local-approval",
        "app-api",
        "app-databases",
        "share-spec",
        "open-read-link",
        "restore"
      ]
    },
    {
      "id": "recovery-cleanup",
      "title": "Recovery and safe cleanup",
      "summary": "LastDB proves what a snapshot covers before it asks services or local storage to retire older material.",
      "participants": [
        {
          "layer": "storage",
          "role": "Provide a consistent snapshot with its native files and covered stream positions."
        },
        {
          "layer": "recovery",
          "role": "Verify recovery dependencies and decide which old cloud data is safe to remove."
        },
        {
          "layer": "relay",
          "role": "Keep the newest checkpoint and later objects; perform LastDB’s authorized trim and sweep requests."
        }
      ],
      "guarantees": [
        "LastDB decides which data recovery still needs.",
        "Cleanup does not infer that inaccessible or unverified data is obsolete.",
        "A snapshot and the later log entries it depends on define recovery coverage."
      ],
      "limits": [
        "A successful upload does not prove that every device has recovered. Cleanup does not wait for every device; a lagging device may need the newest snapshot.",
        "A failed snapshot, dependency, listing, or trim check blocks the associated cleanup. With Write members, cleanup also checks every database stream for unseen changes.",
        "Fresh-home restore does not fall back to an older checkpoint. Frozen later streams can leave recovery incomplete."
      ],
      "how": [
        "Verify snapshot identity, stream positions, and dependent files.",
        "Retain the snapshot and later changes needed for recovery.",
        "Send cleanup instructions only for data that LastDB proves is covered."
      ],
      "parts": [
        "snapshot-cut",
        "personal-snapshot",
        "recovery-chain",
        "restore",
        "restore-checks",
        "file-dependencies",
        "record-file-lifetime",
        "cloud-reclaim",
        "relay-trim",
        "prod-recovery"
      ]
    },
    {
      "id": "app-access",
      "title": "App access and release",
      "summary": "A signed app release declares dependencies, compatible APIs, and schema access; LastDB checks the grant at activation and request time.",
      "participants": [
        {
          "layer": "apps",
          "role": "Declare schemas and request only through the app interface."
        },
        {
          "layer": "app-lifecycle",
          "role": "Sign explicit dependencies and schema IDs from the manifest; check the signed definitions and publisher before activation."
        },
        {
          "layer": "interface",
          "role": "Check the registered app identity and schema grant."
        }
      ],
      "guarantees": [
        "App API compatibility is separate from owner socket compatibility.",
        "Removing app code can remove its grant while preserving records.",
        "A changed app publisher needs explicit owner acceptance; signature and install checks still apply.",
        "Publishing a new definition does not install it. The local node still checks compatibility when it is declared.",
        "An excluded required dependency refuses the install plan. Registry withdrawal does not remove installed copies or their records."
      ],
      "limits": [
        "Managed app installation is not a sandbox.",
        "Rollback does not undo database mutations or arbitrary install effects."
      ],
      "how": [
        "Sign the manifest’s dependencies, schema IDs, and pinned source commit, then verify them during installation. A root-authorized CI signer keeps the same publisher identity.",
        "Use shared definitions for the app and owner APIs, signed catalogs, and schema access. CI compares generated contract snapshots; runtime code still checks compatibility and permissions.",
        "Register declared access when activating the app."
      ],
      "parts": [
        "app",
        "app-api",
        "app-grant",
        "app-registry",
        "app-compatibility",
        "manifest-schemas",
        "managed-app-install",
        "app-remove",
        "app-rollback",
        "app-publish",
        "app-updates",
        "app-publish-rules",
        "app-withdraw"
      ]
    }
  ]
};
