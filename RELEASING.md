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

## Automatic publication

After Quality passes on the exact head, the repository owner approves the
release before merging. Use an **Approve** review on that head. For a
self-authored PR, post a new, unedited comment containing only
`/approve-npm VERSION FULL_PR_HEAD_SHA`. Use the final PR commit, including
the record. The source commit in the record is earlier. A push to the PR
requires a new approval. Resolve any changes requested before approving.

Merge with **Create a merge commit**. The [publisher](.github/workflows/publish-npm.yml)
checks the push, both parents, same-repository PR, source, owner approval,
current main and registry. Routine changes skip publishing. Release merges
run the full checks without publish access. A fresh hosted runner repeats
the checks on approval and archive integrity, then publishes the exact
tarball to `latest` with provenance and scripts disabled. It verifies public
metadata and download integrity. No dependency installation runs in that job.

### Setup and recovery

- Configure the GitHub `npm` environment for the `main` branch only. Bind
  [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for
  `@jfusco/brain-ui` to `JFusco/brain-ui`, `publish-npm.yml` and environment
  `npm` with publish permission. Never add an npm token. Protect access to
  main, the workflow, release scripts and environment settings.
- Set the repository variable `BRAIN_UI_NPM_PUBLISH` to `enabled` to activate
  the publisher. Delete the variable to pause future jobs. Cancel any queued
  or running publish jobs and inspect npm before assuming a write stopped.
  Revoke the npm trust configuration for emergency containment.
- Monitor **Actions → Publish npm**. Manual dispatch on main only verifies
  the current public archive. It cannot publish a version.
- npm can accept an upload several minutes before the archive is downloadable.
  After one publish attempt, the job polls at 15-second intervals for about
  ten minutes (up to 40 checks). Only reads are retried, even if the upload
  timed out. A final in-flight check can finish after the polling window.
- If verification fails, inspect the public version and the failed check first.
  Use the read-only audit to confirm an upload that appeared late.
  For a transient failure or a paused release, rerun **all jobs** on the
  original push while its release is still current. Identical public bytes
  are verified without writing again. A conflicting digest, deprecation,
  newer stable version or unknown registry state stops the run.
- Never replace a published version. For a defective package pause adoption,
  deprecate the affected version under maintainer control, and prepare a
  corrected release in a new PR. Consumer upgrades remain separate reviews.
  The GitHub draft workflow is independent of npm.
