# FeedForward

**"Your last post already knows what you should create next."**

![FeedForward hero with three stacked experiment cards](docs/screenshots/hero.jpg)

## The problem

Instagram Insights tells creators **what happened**: views, reach, saves. It doesn't tell them **what to make next**. Most "AI for creators" tools answer with more captions, or with confident virality predictions nobody can check.

I felt this on my own account, [@travelma3sundos](https://www.instagram.com/travelma3sundos/). I had reach, but I needed a reason for people to stay.

## The goal

Build a tool that turns a creator's own recent numbers into **three clear content experiments**, and earns trust by **showing its working**.

## The audience

**Creators and social media managers** who post regularly, check their Insights and want a smarter next step. They're tired of guesswork and wary of tools that ask for logins or overpromise.

## Positioning

**"Content intelligence, without the fortune-telling."**

FeedForward is deliberately positioned *against* the hype:
- **Not another caption generator.** It works on strategy, not copy.
- **No fake predictions.** Every recommendation traces back to the numbers the creator entered.
- **No login, and data stays in the browser.** Removing friction and privacy worries lets someone try it in seconds.

The name says it: take the *feedback* from your last posts and turn it into *what comes next*.

## The product experience

1. **Feed the feed.** Paste post links and metrics, or simply **upload Insights screenshots**. FeedForward reads them for you.
2. **Get three ranked experiments**, each answering a different strategic question:
   - **Scale a winner.** Your strongest repeatable signal.
   - **Fix a leak.** Where attention isn't turning into follows.
   - **Test a contrast.** A deliberate experiment against your usual pattern.
3. **Each experiment is ready to brief.** It comes with an insight, a hook, a storyboard, a CTA, the metric to watch and the success threshold.

<table>
<tr>
<td><img src="docs/screenshots/manifesto.jpg" alt="Every recommendation shows its work: evidence, interpretation, experiment"></td>
<td><img src="docs/screenshots/analyzer.jpg" alt="Feed the feed: add posts or Insights screenshots"></td>
</tr>
<tr>
<td><img src="docs/screenshots/results.jpg" alt="Results: Discovery isn't the problem. Conversion is."></td>
<td align="center"><img src="docs/screenshots/mobile.jpg" alt="FeedForward on a phone" width="260"></td>
</tr>
</table>

## Tested on real data

I ran it on my own travel posts (try **"View Sundos's finished demo"**). The headline it produced was **"Discovery isn't the problem. Conversion is."** A median **89.7%** of views came from non-followers, but the median follow rate was **0.19%**. The next experiments therefore focus on giving new viewers a recurring reason to follow, rather than chasing more reach.

## Creative direction

**Colour: warm paper with ink, plus violet, lime and coral.** The base feels like a strategist's notebook: calm, analog and trustworthy. **Violet** marks insight, **lime** highlights the action to take, and **coral** flags a leak. The colours do the explaining.

**The card metaphor.** The three experiments appear as a hand of cards you can bring forward ("hover a card, bring it forward"). It suggests *choose your next move*, playful but decisive.

**Typography:**
- **Manrope** for headlines and text: modern, clear and confident.
- **DM Mono** for numbers and labels, so every figure looks like evidence rather than decoration.

**Tone.** Direct and a little cheeky ("Don't post more. Learn faster."), never hype-y.

## What we made

A working MVP that takes a creator from *"here are my numbers"* to *"here's exactly what to test next"* in minutes. I've tested it with my own account's performance data, and it's featured as a case study in my [marketing portfolio](https://sundos-gutty-portfolio.netlify.app/).

## Behind the build

A static web app (HTML, CSS and JavaScript in `dist/`) with an open, deterministic pattern engine rather than a black-box prediction. Screenshots are read on the visitor's device with Tesseract.js OCR. Run it locally with `cd dist && python3 -m http.server 8080`.

---

Concept, strategy and design: **Sundos Gutty** · [Portfolio](https://sundos-gutty-portfolio.netlify.app/) · [@travelma3sundos](https://www.instagram.com/travelma3sundos/)
