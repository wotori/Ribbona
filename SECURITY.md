# Security and data safety

Please use [private vulnerability reporting](https://github.com/wotori/Ribbona/security/advisories/new)
for vulnerabilities, unexpected data access, unsafe archive handling,
credential exposure or a reproducible path to data loss. For general
bugs, open a public issue with synthetic inputs.

Include the app version or commit, operating system, steps, expected result,
impact and a minimal example if possible. Remove personal file names, access
tokens, photos, prompts and private project databases. Keep original
evidence locally. Use a disposable project when reproducing a problem.

We triage reports on the current main branch and latest preview. There is
no supported stable release or guaranteed response time yet.

## Working with the alpha

- Keep independent backups. Test upgrades on a separate copy.
- Treat private projects and history archives as sensitive. They may include
  originals, notes and prompt history. Check public exports before sharing.
- Restore projects only from trusted sources. Checksums detect damaged bytes
  but do not establish authorship.
- The sample provider runs offline. No external API key is required.
- Get binaries from this repository's release page. Check the SHA256SUMS
  file. The initial builds lack publisher signing and Apple notarization.
