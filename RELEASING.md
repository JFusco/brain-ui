# npm releases

## Rehearse npm packaging locally

Run `pnpm run preview:npm "$(git rev-parse HEAD)"` from a Git checkout
with npm and tar available. Supply a full reachable source commit. The command
uses committed files and ignores working tree edits. It prints the temporary
directory, archive location and a private preview record. Remove that
directory after inspecting the result. No registry or publish token is needed.

The repository and staging manifests both stay private. The local rehearsal
uses `UNLICENSED` to distinguish it from the MIT release. It includes four
CSS sources, a consumer readme,
the changelog and a minimal package manifest with a Tailwind peer. It excludes
development hooks and runtime code. The command checks the actual archive
against those inputs, then records its SHA-512 integrity and the four
SHA-256 digests in a separate local `preview.json`.

Keep previews out of releases. Only the MIT package candidate has a public
manifest and an independently reviewed record.

## Verify the MIT package candidate

The [0.2.0 record](releases/0.2.0.json) identifies the [MIT CSS](distribution/LICENSE)
candidate. Run both commands offline from a clean, trusted checkout of the reviewed
record with full Git history, Node 24.14.0, npm 11.9.0 and tar.

```sh
pnpm run candidate:npm 0.2.0
pnpm run candidate:npm 0.2.0 "$ARCHIVE"
```

The first command rebuilds and checks the candidate. Remove its temporary directory afterward.
For the second, set `ARCHIVE` to an absolute tarball path outside the repository. It checks
SHA-512 before comparing all eight files to the recorded Git source. Neither command publishes.

## Prepare a release PR

1. Commit the CSS or distribution changes, the next stable version in
   package.json and a new first `## x.y.z` section with notes in CHANGELOG.md.
   Use a major for removals or renames, a minor for new names, states or
   visual changes, and a patch for compatible corrections.
2. From that clean commit, run `pnpm run release:prepare`. Review and commit
   the new JSON record in the same PR. To revise the package, remove only
   the pending record, commit the revised inputs and prepare it again.
3. Quality compares the PR with its merge base, checks named CSS changes
   and rebuilds the archive. Review visual changes and state semantics by
   hand. Preserve existing records. Keep tools, wiki and dependency-only
   PRs free of package changes.
4. Use a merge commit to preserve the recorded source. Squashing or rebasing
   drops that identity. The package must be approved before publication.
   Verify a public download before separate consumer adoption.
