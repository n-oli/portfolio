---
title: "How does a protein find its shape?"
result: "Built a Colab-ready GPU GROMACS workflow and mentored ten high school fellows across four disease-linked protein studies."
summary: "Molecular dynamics is Newton's laws applied with a lot of patience: give every atom a force field, then step time forward a couple of femtoseconds at a time and watch what the molecule does. As a lab assistant I set up and ran those workflows in GROMACS, and mentored ten high school students through four projects of their own."
field: "Molecular dynamics"
where: "Biotechnology Research Fellowship, Caldwell University"
when: "Jul – Aug 2026"
methods: ["GROMACS", "PyMOL", "Google Colab", "CUDA"]
links:
  - label: "BRFP Repositories"
    href: "https://github.com/BRFP-Molecular-Dynamics-2026"
  - label: "GROMACS for Colab"
    href: "https://github.com/n-oli/gromacs-colab-cuda"
order: 2
---

Each student project asked what a small change does to a protein tied to a disease:

- **Sickle cell anemia:** normal hemoglobin against the mutant that makes red blood cells collapse.
- **Alzheimer's:** whether swapping two sticky residues (F19E and F20E) changes how amyloid-beta peptides clump together.
- **Diabetes:** how replacing a glycine with alanine changes the heat stability of Trp-cage, a miniprotein derived from a diabetes drug, at 310, 360 and 410 K.
- **Cancer:** the tumor suppressor p53.

The real engineering was the plumbing. High school students do not have a cluster, so everything had to run in a free Google Colab notebook. I compiled a CUDA build of GROMACS 2026.3 for Colab's T4 GPUs and packaged it so a notebook can install it quickly, then put together the starter notebooks and the parameter files for each stage: minimization, the two equilibrations, and the production run.

Every group ended with a poster and a repository of their own.
