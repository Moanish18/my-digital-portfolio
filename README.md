# My Digital Portfolio

The personal portfolio of **Moanish Ashok Kumar**: Forward Deployed Engineer Intern at Dyau, Applied AI graduate from Temasek Polytechnic, MITx MicroMasters learner in Statistics & Data Science, and incoming SUTD Design & AI student.

🌐 **Live site:** [moanish18.github.io/my-digital-portfolio](https://moanish18.github.io/my-digital-portfolio/)

## Two pages

- **Main page (`index.html`)**: the short version for recruiters and clients, readable in about 90 seconds. It covers the current role at Dyau, selected work (GraphForge, Skyline Tycoon, Procurement RPA, AI Psychologist), condensed experience, the credentials that matter, education and a downloadable CV.
- **Archive (`archive.html`)**: everything in detail. It has the interactive career knowledge graph, all 27 projects with filters, all eight roles in full, a searchable explorer for all 532 certifications, all 100 skills and selected LinkedIn posts. Links like `archive.html#p-<project-slug>` open a specific project.

## How it's built

Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no dependencies.

| File | What it does |
| --- | --- |
| `index.html` | Main page: short, hand-written copy |
| `archive.html` | Archive page: shells that `app.js` fills from the data |
| `styles.css` | Shared styles for both pages |
| `Moanish_Ashok_Kumar_CV.pdf` | The CV linked from both pages |
| `app.js` | Renders each section that exists on the page, plus the graph, charts and explorer |
| `data.js` | Generated from a LinkedIn export, so don't edit it by hand |
| `tools/build_data.py` | Turns a LinkedIn export into `data.js` |

### Updating from LinkedIn

```bash
python3 tools/build_data.py path/to/Moanish_Ashok_Kumar_LinkedIn_Data.json
git add data.js && git commit -m "Refresh LinkedIn data" && git push
```

The script drops private fields (dashboard stats, post impressions, contributor names), so the raw export never needs to be committed. `.gitignore` keeps it out.

## Get in touch

[LinkedIn](https://www.linkedin.com/in/moanish18) · [GitHub](https://github.com/Moanish18) · [Credly](https://www.credly.com/users/moanish.531fc0ec) · ishmoan@gmail.com
