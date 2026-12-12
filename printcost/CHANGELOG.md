# Changelog

Notable changes to PrintCost. The project has no tagged releases yet.

## Unreleased

### Added
- Separate calculation module with Node.js tests and a GitHub Actions workflow.
- Batch quantity with batch cost, price and profit.
- Field-level messages for missing, negative, out-of-range and fractional entries.

### Fixed
- Out-of-range values are no longer silently clamped or treated as zero in the interface.
- Screen readers get one short price summary instead of the whole results panel.
- Focus stays visible in forced-colours mode, and input borders have higher contrast.
