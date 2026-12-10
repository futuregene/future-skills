---
version: 1.0.0
name: future-rare-disease
description: >
  Run a staged rare-disease workup with the Future clinical tools: extract HPO
  phenotypes from a de-identified case, analyze phenotype-to-disease candidates,
  normalize disease identifiers, retrieve disease, gene and variant evidence, find
  similar cases, and ground the result in literature. Use for rare or undiagnosed
  genetic disease cases. Evidence-linked decision support, never a confirmed diagnosis.
allowed-tools: Bash(future:*)
category: clinical
---

# Rare Disease Workup

The Future CLI handles authentication and lists only the tools this account may
use. Read the live schema before an unfamiliar call instead of copying a parameter
from this page:

```bash
future tools list
future tools describe extract_phenotype
```

If the live schema disagrees with this page, follow the schema and say so.

## When to use, and when not

Use this skill for:

- an undiagnosed or suspected rare genetic disease after the usual workup
- turning a clinical note into HPO terms
- differential diagnosis from a phenotype set
- interpreting a candidate gene or variant in a rare-disease context
- retrieving similar published or internal cases

Do not use it for emergency or acute management, for prescribing or dosing, or as
the sole basis for confirming a diagnosis. De-identify the case first: no names,
ID numbers, phone numbers, addresses, exact dates of birth, or institution names
in `patient_info` or in any query. Keep the mapping in your own notes.

## Tools in this bundle

Each successful call costs 10 credits. A full case is usually 5–8 calls.

| Tool | What it returns | Key arguments |
| --- | --- | --- |
| `extract_phenotype` | phenotypes grouped by relative (Proband, Mother, Father, …), each `{hpo_id, hpo_name, hpo_name_zh, definition}` | `patient_info`, `is_fetal`, `extract_family_history` |
| `get_phenotype_by_hpo_id` | HPO name, Chinese name and definition | `hpo_id` |
| `normalize_disease` | standard name, MONDO/OMIM/ORPHA IDs, definition | `disease` (English only) |
| `phenotype_analyzer` | ranked candidate diseases from three analyzers | `hpo_list`, `domain` (`llm`/`phenobrain`/`pubcasefinder`/`all`), `num_diseases_per_domain` |
| `disease_searcher` | guideline/HPO-frequency and MyDisease evidence for one disease ID | `id` (`ORPHA:`/`OMIM:`/`MONDO:`), `domain` (`all`/`guideline`/`mydisease`), `only_show_hpo_with_frequent_or_more` |
| `case_searcher` | similar cases with their diagnosed diseases | `patient_phenotypes` (HPO IDs), `topk` 1–100, `exclude_case_id` |
| `gene_getter` | gene summary and identifiers | `gene_id_or_symbol` (symbol, Entrez, Ensembl) |
| `variant_getter` | population frequency, ClinVar significance, predictions | `variant_id`, `assembly` (`hg38` default, `hg19`) |
| `variant_searcher` | filtered variant list, optional cBioPortal cancer context | `gene`, `hgvs`, `hgvsp`, `hgvsc`, `rsid`, `region`, `significance`, `frequency_min/max`, `consequence`, `cadd_score_min`, `sift_prediction`, `polyphen_prediction`, `page`, `page_size` |
| `search_paper` | paper results with metadata and AI summaries | `queries` (≤5, English), `information_to_extract`, `max_results_per_query` 1–20 |
| `get_paper` | full text or abstract for one identifier | `paper_id`, `max_k` (KB, default 16 through this route, server lifts to 1024) |

`search_paper` and `get_paper` are also used by the public `future-paper` skill;
the other nine tools require the rare-disease role.

## Workflow

### 1. Prepare the case

Collect what the tools cannot infer: age and sex, age at onset, consanguinity,
family history and segregation, fetal/neonatal status, growth and development,
dysmorphism, relevant labs and imaging, and any candidate gene or variant with
its assembly (hg19 or hg38). Ask for missing items that change interpretation
instead of guessing them.

### 2. Extract phenotypes

```bash
future tools call extract_phenotype \
  --patient_info "<de-identified clinical note>" \
  --is_fetal false \
  --extract_family_history true --raw
```

The result is keyed by relative. Analyze the `Proband` list unless the question is
about family segregation or a fetal case; keep the other keys when inheritance is
part of the answer. The extractor is generative: spot-check implausible terms and
verify uncertain ones with `get_phenotype_by_hpo_id`.

### 3. Verify borderline HPO terms

```bash
future tools call get_phenotype_by_hpo_id --hpo_id HP:0001250 --raw
```

Use this when a term drives the differential but the note's wording is ambiguous.

### 4. Normalize a named disease (optional)

The upstream normalizer accepts English only; translate a Chinese disease name
before calling. Empty IDs mean "no match", not "the disease does not exist" — try
a synonym or the eponym.

```bash
future tools call normalize_disease --disease "Marfan syndrome" --raw
```

### 5. Phenotype to candidate diseases

```bash
future tools call phenotype_analyzer \
  --hpo_list '["HP:0001250","HP:0001263","HP:0000252"]' \
  --domain '["all"]' --num_diseases_per_domain 5 --raw
```

The three analyzers run concurrently: `llm` (45 s), `phenobrain` (up to 120 s),
`pubcasefinder` (45 s). One domain timing out does not invalidate the others.
Report which domains answered and which failed; never present a partial run as a
complete one. Prefer `all` for a first pass, then narrow with
`--domain '["llm","phenobrain"]'` only if a source is known to be down.

### 6. Disease evidence for the top candidates

```bash
future tools call disease_searcher \
  --id ORPHA:558 --domain all \
  --only_show_hpo_with_frequent_or_more true --raw
```

Use `guideline` for HPO frequencies and management, `mydisease` for a cross-database
summary. Keep `only_show_hpo_with_frequent_or_more=true` unless rare associations
are the point; it suppresses incidental HPO terms.

### 7. Similar cases

```bash
future tools call case_searcher \
  --patient_phenotypes '["HP:0001250","HP:0001263"]' \
  --topk 10 --raw
```

`topk` is 1–100. Use `exclude_case_id` when you are evaluating a known case.
Similar cases are support, not evidence of the same diagnosis.

### 8. Genes and variants

```bash
future tools call gene_getter --gene_id_or_symbol FBN1 --raw
future tools call variant_getter --variant_id rs113488022 --raw
future tools call variant_getter --variant_id "chr15:g.48408369C>T" --assembly hg38 --raw
future tools call variant_searcher --gene FBN1 --significance pathogenic --page_size 20 --raw
```

`variant_id` accepts an rsID first (preferred), a genomic position, or an HGVS
coding change such as `NM_004333.4:c.1799T>A`. Set `assembly` explicitly when the
report used hg19. Add `include_cbioportal=true` only for a cancer context.

### 9. Ground the findings in literature

```bash
future tools call search_paper \
  --queries '["FBN1 pathogenic variants Marfan syndrome genotype phenotype"]' \
  --information_to_extract "variant-disease association, segregation, functional evidence" \
  --max_results_per_query 5 --raw
future tools call get_paper --paper_id pubmed_id:23456789 --raw
```

- `queries`: at most five, in English; the server pins the source to papers, so
  web pages never come back from this tool.
- `get_paper` identifiers need a prefix: `pubmed_id:`, `doi:`, `pmc_id:`,
  `arxiv_id:`, or `corpus_id:`. `max_k` is kilobytes.
- For web pages use the `future-web` skill (`web_search`, `fetch_url`);
  `get_page` and `search_page` are not exposed in this bundle.

## Reading the results

Most clinical tools return an evidence object: `evidence_list[]` with
`evidence`, `source`, `source_uri`, `query`, and optional `mentioned_concepts`,
plus an optional top-level `error`. `search_paper` and `get_paper` are transformed
into paper objects (`results[].papers[]`, `paper.body_text`, bibliographic
fields). Use `--raw` when you need the structure, and inspect the returned keys
rather than assuming a field exists.

An empty `evidence_list` means the source had nothing to return; it does not
exclude the disease. An `error` means degraded coverage — report it, do not turn
it into a negative finding. AI summaries and analyzer rankings are generated
text: read them to prioritize, not as verified facts.

## Safety and evidence rules

- Attach an identifier to every clinical claim: HPO, MONDO, ORPHA, OMIM, ClinVar,
  or PMID.
- Keep three layers separate: what the tools returned, what the literature says,
  and your own inference.
- Present candidates as candidates. State what would confirm or refute them
  (segregation, functional data, ACMG classification, specialist review).
- Say which sources answered and which failed, and what that leaves uncovered.
- Never put direct patient identifiers into a tool call; treat every call as data
  leaving the machine.
- Do not repeat a call just because the answer was unwelcome. Budget calls: each
  one costs credits and several are slow.

## Failure handling

| Symptom | What it means | What to do |
| --- | --- | --- |
| `phenobrain` timeout after ~120 s | upstream predictor slow or down | report the missing domain; do not silently retry |
| `pubcasefinder` error or truncated payload | upstream intermittently returns broken JSON | retry once, then mark the domain unavailable |
| `normalize_disease` returns empty IDs | no match for that string | try a synonym or eponym; do not conclude absence |
| `variant_getter` assembly mismatch | the variant coordinate is not on the requested build | retry once with the other assembly, and say which was used |
| tool not found | the account lacks the role, or the tool is not enabled | check `future tools list`; do not guess another tool's name |

## Boundaries with other skills

- `future-paper` for a systematic literature review or bulk paper retrieval.
- `future-web` for current web content and page retrieval.
- `future-database-lookup` for direct queries to named public databases.
- Do not call `think`, `get_page`, or `search_page`: they are deliberately not
  part of this bundle.

## Worked example

A de-identified 3-year-old with developmental delay, seizures and microcephaly:

```bash
future tools call extract_phenotype --patient_info "3-year-old, global developmental delay, recurrent seizures since 18 months, microcephaly, no dysmorphism" --raw
future tools call phenotype_analyzer --hpo_list '["HP:0001263","HP:0001250","HP:0000252"]' --domain '["all"]' --num_diseases_per_domain 5 --raw
future tools call disease_searcher --id MONDO:0007947 --domain guideline --raw
future tools call case_searcher --patient_phenotypes '["HP:0001263","HP:0001250","HP:0000252"]' --topk 10 --raw
future tools call search_paper --queries '["developmental delay seizures microcephaly monogenic causes"]' --max_results_per_query 5 --raw
```

Then answer in the user's language: phenotype list as extracted, ranked candidates
with their IDs, supporting and conflicting evidence, similar cases, literature,
missing data, and the next confirmatory step. Do not end with a diagnosis.

## Final checklist

- [ ] the case text contains no direct identifiers
- [ ] HPO terms were spot-checked, not accepted blindly
- [ ] every candidate has a disease ID and at least one supporting source
- [ ] failed or missing sources are stated
- [ ] tool output, literature and inference are distinguishable
- [ ] candidates are framed as hypotheses, with a confirmation path
