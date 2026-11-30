# Custoden threat intelligence

Software supply chain and CI/CD attack campaigns, as machine-readable files. Every indicator comes from published research and links to its source.

| Path | Contents |
|---|---|
| [`campaigns/`](campaigns) | One JSON file per campaign: summary, scale, affected packages or actions, indicators, techniques and sources |
| [`techniques/`](techniques) | Recurring attack techniques, with defenses and references |
| [`index.json`](index.json) | All campaigns and techniques in one file |
| [`indicators.csv`](indicators.csv) | Every indicator with its campaign and source |
| [`schema/`](schema) | JSON Schemas for campaign and technique files |

## Use it

```bash
curl -s https://raw.githubusercontent.com/Custoden/intel/main/indicators.csv
```

Browse the campaigns at [custoden.com/intel](https://custoden.com/intel), or follow new ones with the [RSS feed](https://custoden.com/intel/feed.xml) or [JSON Feed](https://custoden.com/intel/feed.json).

Indicator types include file names and paths, SHA-256 hashes, domains, IP addresses, URLs, literal strings found in malware, workflow file names, branch names, commits and wallet addresses. Values are stored exactly, not defanged, so treat the files as data and do not open the URLs.

The [Custoden API](https://docs.custoden.com) checks packages and workflows against these campaigns, along with behavior that new variants share.

## Accuracy

Each campaign is checked against at least one primary source, usually several. A few rules keep the data honest:

- An indicator is included only if it appears in the cited source.
- Numbers in `scale` are quoted as the source states them, with the source.
- `first_seen_basis` says whether the date is the first malicious activity or the first public report.
- `notes` records conflicting reports, and indicators that can also appear in legitimate use, such as shared cloud IP addresses.

Attackers move infrastructure and reuse names, so a match is a lead to investigate, not proof of compromise. If you find an error, open an issue or pull request with a source.

## Contributing

Add or change a file in `campaigns/` or `techniques/`, then run:

```bash
npm run build   # regenerates index.json and indicators.csv
npm test        # validates every file against the schemas
```

Pull requests need a public source for every claim and indicator. See the [security policy](https://github.com/Custoden/.github/blob/main/SECURITY.md) to report something privately.

## License

[CC BY 4.0](LICENSE). Credit "Custoden threat intelligence" and link to this repository. The cited research belongs to its authors.
