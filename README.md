# My Digital Portfolio

The personal portfolio of **Moanish Ashok Kumar**: Forward Deployed Engineer Intern at Dyau, Applied AI graduate from Temasek Polytechnic, MITx MicroMasters learner in Statistics & Data Science, and incoming SUTD Design & AI student.

🌐 **Live site:** [moanish18.github.io/my-digital-portfolio](https://moanish18.github.io/my-digital-portfolio/)

## What's on it

- **Career knowledge graph**: an interactive force-directed graph of every organisation, project and core technology, with links worked out from what each project used. Hover, drag, or click a project to open it.
- **Selected work**: GraphForge (Dyau), Skyline Tycoon, the Mandai Procurement RPA bot, the AI Psychologist chatbot and more, plus all 27 projects with filters.
- **Experience**: all eight roles since 2023, from Blackmagic Design to Dyau.
- **Credentials explorer**: all 532 certifications from 30 issuers, with search, issuer and year filters, an issuer breakdown and a per-month chart.
- **Skills, writing, education**, a recommendation from Mandai, and a countdown to National Service (7 Jan 2027).

## How it's built

Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no dependencies.

| File | What it does |
| --- | --- |
| `index.html` | Layout, styles and hand-written copy |
| `app.js` | Renders everything from the data, plus the graph, charts and explorer |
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
