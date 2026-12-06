# FeedForward

**Your last post already knows what you should create next.**

FeedForward turns recent post performance into **three evidence-backed content experiments**: *scale a winner*, *fix a leak* and *test a contrast*. Each one comes with a hook, a storyboard, a CTA and a clear definition of success.

![FeedForward hero with three stacked experiment cards](docs/screenshots/hero.jpg)

## Why I built it

> I had reach. I needed a reason for people to stay.

After growing [@travelma3sundos](https://www.instagram.com/travelma3sundos/) to 26K followers, I saw the gap between discovery and growth: most of my views came from non-followers, but very few of them followed. Caption generators didn't help. I wanted a tool that reads *my* numbers and tells me what to test next, and shows its working.

## How it works

1. **Add posts.** Paste Instagram, TikTok or YouTube links and type in the metrics, or **upload Insights screenshots**. These are read in the browser with OCR, using [Tesseract.js](https://tesseract.projectnaptha.com/).
2. **Analyze.** A deterministic pattern engine compares save, share and follow rates, non-follower reach and watch time across posts. It finds the strongest repeatable signal, the biggest reach and the clearest conversion leak.
3. **Get three ranked experiments.** Each one links back to the numbers that produced it.

<table>
<tr>
<td><img src="docs/screenshots/manifesto.jpg" alt="Every recommendation shows its work: evidence, interpretation, experiment"></td>
<td><img src="docs/screenshots/analyzer.jpg" alt="The analyzer where posts and Insights screenshots are added"></td>
</tr>
<tr>
<td><img src="docs/screenshots/results.jpg" alt="Results: Discovery isn't the problem, conversion is"></td>
<td align="center"><img src="docs/screenshots/mobile.jpg" alt="FeedForward on a phone" width="260"></td>
</tr>
</table>

Use **"View Sundos's finished demo"** to see a full analysis of real posts from my travel account.

## Transparent by design

- **No login, no fake predictions.** It doesn't predict virality or invent missing data. Every finding can be traced to the metrics you entered.
- **Your data stays in your browser.** Posts are saved to `localStorage`, and screenshots are processed on your device and never uploaded.

## Tech

Vanilla JavaScript, HTML and CSS in `dist/`, with no build step. Tesseract.js (from a CDN) handles the screenshot OCR. Fonts are Manrope and DM Mono.

## Run it locally

```bash
cd dist
python3 -m http.server 8080
```

Then open <http://localhost:8080>. Any static host works: publish the `dist` folder.

---

Built by **Sundos Gutty** · [Portfolio](https://sundos-gutty-portfolio.netlify.app/) · [Instagram @travelma3sundos](https://www.instagram.com/travelma3sundos/)
