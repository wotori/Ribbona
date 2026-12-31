# Roadmap

Ribbona helps an editor choose material in context. The same source can
belong to several selections. Each selection keeps its own ranking, notes
and history.

## Available in the first alpha

- Independent ribbons and source navigation, plus a Rust command-line client.
- Local projects, verified image imports, transcript excerpts and presentation order.
- A reference canvas with groups, notes and session undo.
- A read-only ImageGrid Classic 3.1 importer, private archives and public deliveries.
- An offline studio for tracing variations back to their sources. Generation,
  job failures and spending use a local simulation.

## Next milestone · reliability

1. Exercise migration, interrupted writes, recovery, low disk space and concurrent editors on each supported operating system.
2. Measure cold loading, navigation and peak memory with 100,000 items and with varied large images on a canvas.
3. Review native command permissions, private archive contents and public export boundaries.
4. Test downloads on clean systems, improve installation and prepare signing and platform-specific packaging.

## Later experiments

[Select a sound or video passage](docs/selection.md) and compare takes.
Investigate localization, additional adapters and optional assistance for
reviewing a shortlist. A live provider would require separate consent,
cost review, verified integration and a way to turn it off.

The [engineering checklist](TODO.md) retains the original task IDs and links
to the evidence for each milestone. The alpha is an early preview. Stable
release acceptance and a live service trial remain separate decisions.
[Suggest a workflow](https://github.com/wotori/Ribbona/discussions).
