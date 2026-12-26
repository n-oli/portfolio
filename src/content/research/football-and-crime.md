---
title: "Do college football games really raise crime?"
result: "Home-game vandalism (+12.9%, p = 0.034) and assault (+11.3%, p = 0.055) effects held only under negative binomial regression; a linear fixed-effects model found nothing significant."
summary: "Rees and Schnepel (2009) reported that when a college town hosts a football game, assaults go up by about 9% and vandalism by about 18%, and that away games do nothing. We tried to get the same answer from public data."
field: "Replication study"
where: "Data Science Summer School, Microsoft Research NYC"
when: "Jun 2026"
collaborators: "With Nava Nizard"
methods: ["R", "Bash", "Makefile", "Negative binomial regression", "Fixed effects", "NIBRS"]
links:
  - label: "Code & Report"
    href: "https://github.com/msr-ds3/sports-crime-2026-group-3"
  - label: "Original Paper"
    href: "https://jvlone.com/sportsdocs/footballGamesCrime2009.pdf"
order: 3
---

That meant rebuilding their dataset: FBI incident reports (NIBRS) for 2000 to 2005, game schedules pulled from ESPN through `cfbfastR`, and a hand-made mapping from 26 football programs to the police agencies in their towns. A shell script filters the raw files, an R script joins everything into one row per day per agency, and a Makefile runs the whole chain.

My side was mostly the modeling. A plain linear regression with agency, weekday, month and year fixed effects found **nothing significant** for home or away games. Switching to the negative binomial model the authors used brought the effect back, though not with the paper's numbers:

- **Vandalism:** +12.9% on home game days (p = 0.034), against the paper's +18%.
- **Assaults:** +11.3% (p = 0.055), against the paper's +9%. Right on the edge.
- **Away games:** no effect, which matches the paper.
- **Winning versus losing:** the paper found both mattered. We could not reproduce that in either model.

So the headline survives, roughly. The details did not all come with it, and which model you pick decides whether there is a result at all.
