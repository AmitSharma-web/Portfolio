# How to write the perfect prompt (for Claude, or any AI)

A good prompt is a good **brief**. The AI can't read your mind, see your screen, or know what "nice" means to you. Everything it doesn't know, it guesses, and guesses are where results go wrong.

This guide uses this portfolio as the running example.

---

## The formula

```
GOAL      What you want, in one sentence.
CONTEXT   Who it's for, where it'll be used, what already exists.
CONTENT   The real facts, text, links and files it should use.
STYLE     How it should look and feel, with references.
SCOPE     What to change, and what NOT to touch.
DONE      How you'll judge it's finished.
PROCESS   How you want it to work: ask first? plan first? phases?
```

You don't need every line every time. For anything bigger than a small fix, though, the first three plus **DONE** make a huge difference.

## Bad → good, with this portfolio

**❌ Vague**
> make a portfolio smooth and animated like senior developers do

The AI has to invent your name, your projects, your colours and your taste, so you get something generic. (That's what happened with the first version of this site.)

**✅ Specific**
> **Goal:** Build my personal portfolio website.
> **About me:** Amit Sharma, nickname "Anshu". BCA graduate 2026 from SVGC Ghumarwin, Himachal Pradesh. MERN stack, Next.js, TypeScript, PHP, Flutter/Dart (made small Flutter games). Currently building live projects.
> **Links:** GitHub https://github.com/AmitSharma-web · LinkedIn … · email …
> **Projects:** use my GitHub repos; StayBite and ShopEase are the most important.
> **Style:** premium and animated but personal, not a template. Dark + light toggle. I like [link to a site] for its hero animation and [link] for its typography. **Avoid** black + orange.
> **Must have:** 3D hero, a CV section with a downloadable PDF, mobile-friendly.
> **Process:** first show me a short plan and ask anything you're unsure about. Build in phases.
> **Docs:** README, DESIGN.md, SETUP.md.

## 10 rules that matter most

1. **Give real content, not placeholders.** Names, numbers, links, project descriptions. The AI writes better *around* real facts than it invents them.
2. **Show, don't describe.** "Like the hero of `https://…`" beats "make it cool". Paste links or attach screenshots, and say *which part* you like: the font? the scroll effect? the colours?
3. **Say what you DON'T want.** "No black + orange", "no horizontal scroll", "don't touch the Contact section". Negative constraints prevent most redo cycles.
4. **Ask it to ask you.** End with *"Before you start, ask me anything you need to know."* For big tasks this one line is worth more than any other.
5. **Ask for a plan first on big work.** *"Show me the plan and wait for my OK."* Fixing a plan is free; fixing a built site is slow.
6. **One change per message when iterating.** "Make the hero name bigger and move the clock to the footer" is fine. Ten unrelated changes in one paragraph means some get missed.
7. **Be precise in feedback.** Not "I don't like it", but *"the mountains are too dark in light mode; the text is hard to read."* Name the **section**, the **thing**, and **what's wrong**.
8. **Define "done".** *"Done = works on phone and desktop, both themes, no console errors, CV fits one page."*
9. **Point at files when you know them.** *"In `src/lib/data.ts`, add a project…"* is faster and safer than "add a project somewhere".
10. **Check, then iterate.** Look at the result, then give the next instruction. Small loops beat one giant prompt.

## Ready-to-use templates

### New feature
```
Add <feature> to <section/page>.
It should <behaviour>. On mobile it should <behaviour>.
Style: match the existing design (see DESIGN.md). Reference: <link/screenshot>.
Don't change: <things to leave alone>.
Done when: <checks>.
Ask me if anything is unclear before starting.
```

### Change the look
```
In the <section> section, the <element> looks <problem>.
I want it to feel more <adjective>, like <reference + which part>.
Keep the same content. Show me before/after screenshots.
```

### Fix a bug
```
Bug: <what happens>.
Expected: <what should happen>.
Steps: 1) open … 2) click … 3) see …
Where: <page / section / device / browser / theme>.
Error message (if any): <paste it exactly>.
```

### Update content
```
Update src/lib/data.ts:
- Add project: <title>, <one-line summary>, stack <…>, live <url>, code <url>
- Change my role to "<…>"
Then regenerate the CV PDF.
```

### Ask for options before deciding
```
Give me 3 different directions for <thing>, each with a one-line description
and what makes it different. Don't build anything yet.
```

## Words that change the result

| Say | Gets you |
| --- | --- |
| "minimal / editorial / brutalist / playful / luxurious" | a whole visual direction in one word |
| "subtle" vs "dramatic" | how strong the motion is |
| "like a human designed it, not a template" | asymmetry, real details, fewer gradients |
| "production-ready" | error handling, accessibility, performance care |
| "explain what you changed" | a summary you can learn from |
| "keep it simple" | fewer dependencies, less cleverness |

## Iterating on THIS portfolio: example prompts

- *"Replace the AS monogram in About with my photo at `<path to your photo>`."*
- *"Add a new project called X to data.ts with this description: … and take a screenshot of <url> for its preview."*
- *"Make the 3D mountains move slower and add more snow, only in dark mode."*
- *"Here's the site I like: <url>. Copy the feel of its project section, not its exact design, for my Work section."*
- *"Deploy this to Vercel and give me the link."* (needs your GitHub/Vercel account)

## Remember

> The AI is like a very fast, very skilled teammate who joined **today**.
> It knows how to build anything, but nothing about **you** until you tell it.
