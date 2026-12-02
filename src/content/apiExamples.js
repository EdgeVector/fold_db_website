// Copyable examples for the current app API. Reviewed against LastDB source
// revision cb0e315d20fd1238a2bcba8442f7d9a1db195405.
// Ask the selected node for its paths. Never send an app request to the owner socket.
const socketSetup = field => `socket="$(lastdb status --json | jq -er 'select(.running) | ${field}')" &&
[ -S "$socket" ] &&`;
const ownerSocket = socketSetup('.socket');
// Earlier CLIs report only .socket. Their app socket is in the same folder.
const appSocket = socketSetup('(.app_socket // (.socket | sub("[^/]+$"; "apps.sock")))');
export const HEALTH = `${ownerSocket}
curl --fail --silent --show-error --unix-socket "$socket" http://localhost/health`;

export const SCHEMA_DECLARE = `${ownerSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/api/apps/declare-schema \\
  -H 'Content-Type: application/json' \\
  -d '{"app_id":"notes","schema":{"name":"notes/Note","schema_type":"Hash","record_keys":{"primary":{"kind":"hash"},"alternates":{}},"fields":["id","title","body"],"field_types":{"id":"String","title":"String","body":"String"},"field_descriptions":{"id":"Note id","title":"Title","body":"Note text"},"field_versions":{"id":1,"title":1,"body":1}}}'`;

export const CLI_READ_ONE = 'lastdb get notes/Note --key-hash n1 --json';

export const READ_ONE = `${ownerSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/v1/read \\
  -H 'Content-Type: application/json' \\
  -d '{"reads":[{"schema":"notes/Note","key":{"hash":"n1"}}]}'`;

export const WRITE_CREATE = `${ownerSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/v1/write \\
  -H 'Content-Type: application/json' \\
  -d '{"mutations":[{"schema":"notes/Note","op":"create","key":{"hash":"n1"},"record":{"id":"n1","title":"First note","body":"Hello"}}]}'`;

export const WRITE_REPLACE = `${ownerSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/v1/write \\
  -H 'Content-Type: application/json' \\
  -d '{"mutations":[{"schema":"notes/Note","op":"replace","key":{"hash":"n1"},"revision":"REVISION_FROM_READ","record":{"id":"n1","title":"Revised title","body":"Updated text"}}]}'`;

export const LIST_KEYS = `${ownerSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/v1/read \\
  -H 'Content-Type: application/json' \\
  -d '{"reads":[{"schema":"notes/Note","keys_only":true,"limit":100}]}'`;

export const APP_SOCKET_READ = `${appSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/v1/read \\
  -H 'Content-Type: application/json' \\
  -H 'X-LastDB-App: notes' \\
  -d '{"reads":[{"schema":"notes/Note","key":{"hash":"n1"}}]}'`;

export const SHARE_GRANT = `${appSocket}
curl --fail-with-body --unix-socket "$socket" \\
  -X POST http://localhost/v1/x/databases \\
  -H 'X-LastDB-App: family-owner' \\
  -H 'Content-Type: application/json' \\
  -d '{"action":"grant","database":"family-notes","grantee":"RECIPIENT_64_CHAR_NODE_KEY_HEX","role":"submit","period_ms":86400000,"renew_until_ms":RENEWAL_END_UNIX_MS}'`;

export const PUBLISH_MANIFEST = `{
  "app_id": "notes-app",
  "version": "1.0.0",
  "description": "A local notes app",
  "dependencies": [],
  "schemas": [
    {
      "name": "Note",
      "schema_type": "Hash",
      "record_keys": { "primary": { "kind": "hash" }, "alternates": {} },
      "fields": ["id", "title", "body"],
      "field_types": { "id": "String", "title": "String", "body": "String" },
      "field_descriptions": { "id": "Note id", "title": "Title", "body": "Note text" },
      "field_versions": { "id": 1, "title": 1, "body": 1 }
    }
  ],
  "access": { "read": ["notes-app/Note"], "write": ["notes-app/Note"], "extensions": [] }
}`;

