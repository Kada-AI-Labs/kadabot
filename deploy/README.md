# ARM64 server

Run the original daemon from TypeScript with Node 24; no alternate frontend or
authentication layer. `state/` holds its private config, credential keys, tasks,
Pi home and pairing credentials. Preserve it together with `workspace/`.

The daemon listens on loopback port 4319. Public nginx exposes only the native
`/remote` pairing portal under the configured `remoteOrigin`; `/kada/app` redirects
to it. Keep `/v1` and the owner workbench private. The portal requires a native
device pairing token and retains the project's existing approvals and budget.
Never place tokens in the desktop catalog or URL query parameters.

This profile uses the original embedded portal without compiling the optional
desktop SPA. The image includes the bundled skills and the document reader.
The reader uses its own Python environment under `/opt/kada-documents`.
