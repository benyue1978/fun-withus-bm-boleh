# Author response to LF-R6

The public gate resolves the fixed build input
`content/rights-lineages.json`. A workflow must have exactly one registered
entry matching the pack ID, candidate version and source checksum. The
registry pins the historical artifact bytes and content checksum and records
the source revision. The LANG-FIX-01 entry explicitly binds the derived
baseline to PACK-04. Other registered workflows must use the historical
artifact's own content checksum. Unknown workflows fail closed.

The history is checked against the registered baseline. Only rights, source
metadata and editorial records may change within this workflow. Version
identities remain fixed and their checksums are rebuilt. The registry is
included in the build fingerprint. A future lineage requires an explicit
reviewed registry entry and fresh authorization.

Tests attempt a self-consistent renamed 1.3.2 candidate, an unknown workflow,
a registered workflow with a forged baseline, and an unreviewed content
change. They also exercise the registered path and the public build. These
checks establish recorded integrity. Independent approval remains necessary.
