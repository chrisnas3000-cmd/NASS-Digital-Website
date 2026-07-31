# Fonts

All three families are licensed under the **SIL Open Font License 1.1**, which
permits self-hosting and redistribution with the software they're bundled in.

| Family | Role | Designer | Source |
| --- | --- | --- | --- |
| Fraunces | display | Undercase Type (Phaedra Charles, Flavia Zimbardi) | https://github.com/undercasetype/Fraunces |
| Inter | body | Rasmus Andersson | https://github.com/rsms/inter |
| IBM Plex Mono | labels & data | IBM / Mike Abbink, Bold Monday | https://github.com/IBM/plex |

Files here are the `latin` and `latin-ext` woff2 subsets, as served by Google
Fonts. Fraunces and Inter are variable — one file covers every weight in range.

The full OFL text ships with each project at the source links above.

## Re-generating these

They were fetched from the Google Fonts CSS API and rewritten to local paths.
To change families or weights, request the new CSS, download the `latin` and
`latin-ext` woff2 files, and update `assets/css/fonts.css` to match. Keep the
`unicode-range` declarations — they're what stops a browser downloading subsets
the page never uses.
