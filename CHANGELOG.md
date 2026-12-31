# Changelog

## 0.1.0-alpha.1

First standalone preview of Ribbona. The project began in the
[ImageGrid experiment](https://github.com/wotori/ImageGrid/pull/2).

- Select stills and timed text in independent ribbons without changing source order.
- Arrange references and notes on a per-selection canvas.
- Import Classic 3.1 projects into separate folders. Export a public selection
  or keep a private copy with its decision history.
- Explore creative briefs, references and simulated generation locally.
- Run the same selection operations from the Rust CLI.
- Restore archives with the former ImageGrid Next report heading and verify
  the complete body against the catalog.
- Handle directory synchronization on Linux and protect a newly created
  destination directory from concurrent export on Windows.

### Moving from the experiment

The app identity and executable names have changed. Open the project folder
explicitly in Ribbona. The new app uses its own recent-project setting.
Version 11 is the current database schema. Preserve a backup before editing
older projects. See [installation and limitations](docs/quick-start.md).
