# Proposals for posts 2–4 (Software Architecture series)

Drafted 2026-12-01 by three parallel agents (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval.


---

STEP 4 PROPOSAL: post 2 of 21, `arch-thinking-like-an-architect` (act Foundations, book ch. 2)

Checked first: post 1 (`arch-big-picture`) already covers architecture vs design with the three tests and the `SwaSpectrum` demo, the message queue, the accidental architect and the "decide and guide" table. Post 2 recaps that in two sentences, links back to post 1 and spends its words on what post 1 left out: breadth, trade-off analysis, business drivers and hands-on coding.

1. FRONT MATTER
- Slug: `arch-thinking-like-an-architect`
- Title EN: "How an architect thinks: know a little about a lot, and price every option"
- Title VI: "Architect tư duy thế nào: biết rộng, và luôn tính cái giá của mỗi lựa chọn"
- Description EN (173 chars): "Why architects trade some depth for breadth, how to weigh the downside of every option, and how to keep coding without blocking the team, shown on a sandwich chain's orders."
- Description VI (214 chars): "Lựa chọn nào cũng có cái giá. Bài này chỉ cách architect cân cái giá đó trên hệ thống đặt bánh mì: biết rộng thay vì chỉ biết sâu, hỏi phía kinh doanh trước khi chọn, và vẫn viết code mà không làm cả team phải chờ."
- Category: `system-design`
- Tags: ["software-architecture", "trade-offs", "technical-breadth", "architecture-katas"]

2. ANGLE
For a developer in their first two years: what does an architect do differently when the Silicon Sandwiches team asks "how should a new order reach the kitchen, the driver and the customer?" The architect knows several options exist, prices the downside of each as carefully as the upside, asks the business which cost it can live with, and still writes code without becoming the team's bottleneck.

3. OUTLINE (English body target about 2,300 words; at most 2 new terms per section; every section has its visual, mirrored in the VI block)

Opening (no heading)
- Hero (real image): a photo of a ship's radar screen from Wikimedia Commons. Metaphor: an architect scans wide before steering. Licence to be checked in Step 6.
- Quote: Rich Hickey as cited in ch. 2: "Programmers know the benefits of everything and the trade-offs of nothing. Architects need to understand both."
- Hook (kata scene): a Silicon Sandwiches developer proposes "the order service broadcasts every new order, anyone who cares listens. It's decoupled, done." It looks like the obvious answer. The post shows what it costs and who has to decide whether that cost is acceptable. Then the four questions the post answers, the TL;DR Callout, and a Concepts box with 1 term: "architectural thinking".

## Two kinds of question | Hai loại câu hỏi (~250 words)
- Question it answers: the same feature raises small questions and big ones. Which is which?
- Kata scene: "text the customer when the sandwich is ready." The wording of the text and which class sends it are design questions. How the order service tells four other parts of the system is an architecture question.
- Visual: SVG figure `SwaOneFeatureTwoQuestions`. One feature card splits into a design branch and an architecture branch, each tagged with who decides it and how costly it is to undo. Links to post 1's spectrum demo; no new demo here.
- Concepts: strategic decision, tactical decision.

## Breadth over depth | Biết rộng hơn biết sâu (~400 words)
- Question it answers: what kind of knowledge does the architect role need, and what does a developer give up to get it?
- Kata scene: the kata needs several outside map services with live traffic and three ways to pay. One developer knows one payment gateway inside out. Another knows that five exist and roughly what each costs. Short book quote: knowing "that five solutions exist" beats being expert in one. The three zones (what you know, what you know you don't know, what you don't know you don't know) are explained in words only.
- Visual: SVG figure `SwaDepthBreadth`, our own drawing and not the book's pyramid. Two skill profiles drawn as bars per topic: a developer two years in (a few tall bars) and an architect (many short bars, plus one tall bar kept on purpose). Faded bars show expertise that is allowed to shrink. Also a Callout on the two ways this goes wrong: trying to stay expert in everything, and stale expertise.
- Concepts: technical depth, technical breadth.

## Keeping breadth fresh | Giữ kiến thức không bị cũ (~400 words; holds the real-world case)
- Question it answers: how do you keep up without burning out, and how do you notice that your knowledge has gone stale?
- Content: the 20-minute rule (every morning, before email). The Clipper bubble from the book in one line. Then the real-world case: how Thoughtworks builds its Technology Radar.
- Visuals:
  - Real image: screenshot of Technology Radar Vol. 35 (Nov 2026) showing the Caution ring.
  - Real image: screenshot of the Build Your Own Radar tool.
  - SVG figure `SwaUnknownsLamp`: a pool of lamplight. Names of technologies move from the dark zone (don't know you don't know) into the dim ring (know you don't know) after a 20-minute read; one moves into the lit centre after a trial.
- Concepts: stale expertise, technology radar.

## Weighing a choice | Cân một lựa chọn (~450 words)
- Question it answers: is broadcasting the new order really better than sending it to each receiver directly?
- Kata scene: a new order has to reach the kitchen screen, driver dispatch, the customer SMS, and later a promotions service. Two options: one broadcast channel, or one queue per receiver. The upside and downside of each are listed with equal effort, in sandwich-shop terms:
  - adding a new receiver (who has to change code?)
  - who can read the customer's address
  - one message format for everyone vs one per receiver
  - seeing a backlog per receiver during the lunch rush
- Third Law tie-in: a middle option, a topic with one queue per receiver (AWS fan-out docs, Encore). Points to post 12 for the depth.
- Visuals:
  - SVG figure `SwaTopicVsQueues`: a left/right face-off of the two options in Silicon Sandwiches terms. Not the book's table or its auction example.
  - DEMO 1 `SwaNotifyTradeoffDemo` ("A new order: broadcast or one queue each?"). The reader picks broadcast, queue per receiver, or both combined. Then the reader fires three events one at a time and watches a running tally of the costs paid:
    - "Promotions wants order history": count of changes to the order service.
    - "Dispatch needs the address, Promotions must not see it": who can read the field, and whether the shared format has to change.
    - "Lunch rush, the SMS sender slows down": whether a per-receiver backlog is visible.
    - Seeded and deterministic; the logic goes in `swa-demo-model.ts`.
- Concepts: topic (publish/subscribe), message contract.

## Ask the business | Hỏi phía kinh doanh (~450 words)
- Question it answers: when both options have real costs, who breaks the tie, and how?
- Kata scene: where should local promotions live?
  - Option A: one shared promotions engine that shop owners configure.
  - Option B: each franchise runs its own promotions add-on.
  - Option C: head office enters each shop's deals by hand.
  - The facts that decide it come from the kata: every franchise has a different owner, labour is cheap and staff are not technical, and there are plans to go overseas.
  - "It depends" is treated as the start of the analysis: list the factors (environment, business drivers, culture, budget, deadline, team skills).
  - Frozen Caveman: a manager who asks "but what if the map service goes down again?" in every review. The point is telling a real risk from a feared one.
  - Hand-off: post 4 turns business drivers into architecture characteristics. This section does not derive them.
- Visuals:
  - DEMO 2 `SwaLeastWorstDemo` ("Pick the least worst promotions option"). The reader moves four weight sliders for what the business cares about: launch speed, running cost, freedom for each shop, keeping customer data safe. A ranked list of options A, B and C updates. Each option's downside line must be uncovered before its score shows, so the cons are read. A note appears when two options are within a small margin ("ask the business, don't guess"). Seeded first render.
  - Optional SVG `SwaItDepends`: the "it depends" factor checklist with the two promotions options scored against it. Can be dropped to stay within 6 figures.
- Concepts: business driver, least worst architecture.

## Code, but off the critical path | Vẫn code, nhưng tránh đường găng (~350 words)
- Question it answers: should an architect still write code, and which code?
- Kata scene: the architect keeps the order framework for herself. Three developers wait on it through the sprint while she is in meetings.
  - The fix: hand framework code to the team and take a small feature one to three sprints out (for example the pickup-time screen).
  - Other hands-on work: proofs of concept written to production quality (they become the example others copy), tech debt, bug fixes, automated checks (pointer to post 5), code reviews.
  - Gregor Hohpe's "architect elevator": riding between the engine room (code) and the penthouse (business), which ties this section back to the previous one.
- Visuals:
  - SVG figure `SwaBottleneck`: two sprint timelines. In one, three developers' bars stall behind the architect's framework task. In the other, the work is delegated and nobody waits.
  - Real image: a Wikimedia Commons photo of an old elevator or paternoster lift, for Hohpe's metaphor. Licence to be checked.
- Concepts: critical path, proof of concept.

## Key takeaways (4–5 bullets) and ## Review questions (5, each naming the section that answers it). No visuals, as the style guide allows for these two sections.

Visual totals:
- 2 demos.
- 5 on-page SVG figures (6 with `SwaItDepends`).
- 4 real visuals: hero radar photo, Thoughtworks Radar screenshot, Build Your Own Radar screenshot, elevator photo. A fifth is possible: the AWS SNS-to-SQS fan-out diagram from the AWS docs.
- Component prefix `Swa*`; demo logic in `swa-demo-model.ts` so `node --test` can test it.

4. REAL-WORLD CASE
- What: how Thoughtworks builds its Technology Radar.
  - About 18 senior technologists (the Technology Advisory Board) publish it twice a year.
  - Thoughtworkers nominate technologies they have seen on client projects; the board debates where each one goes.
  - Four quadrants and four rings. The outer ring is now called "Caution" in Vol. 35 (Nov 2026); the book and older volumes call it "Hold".
  - Thoughtworks encourages people to build their own radar with the Build Your Own Radar tool. Neal Ford's 2016 post explains why: manage skills like a financial portfolio and refresh a personal radar a couple of times a year.
- Why it fits: it is a real, repeatable practice of breadth and of weighing technologies against each other, done by the book's co-author's company. It shows a 0–2 year developer a habit they can copy this week. The spec also lists it as this post's candidate.
- Sources read:
  - https://www.thoughtworks.com/radar/faq
  - https://www.thoughtworks.com/radar
  - https://www.thoughtworks.com/insights/blog/build-your-own-technology-radar

5. SOURCES
- Book: Fundamentals of Software Architecture (2nd ed.), Mark Richards and Neal Ford, ch. 2 (main), plus ch. 1 (laws) and ch. 5 (Silicon Sandwiches kata, used only for paraphrased scene facts). Checked against `books/fosa/full_text.txt`: knowledge pyramid, "five solutions" line, 20-minute rule, Frozen Caveman, Clipper bubble, Richards and Ford quotes, Bottleneck Trap, POC advice.
- Thoughtworks, Technology Radar FAQ: https://www.thoughtworks.com/radar/faq
- Thoughtworks, Technology Radar Vol. 35 (Nov 2026): https://www.thoughtworks.com/radar
- Neal Ford, "Build Your Own Technology Radar" (Thoughtworks, 2016-11-06): https://www.thoughtworks.com/insights/blog/build-your-own-technology-radar
- Gregor Hohpe, "The Architect Elevator — Visiting the Upper Floors" (martinfowler.com, 2017-05-24): https://martinfowler.com/articles/architect-elevator.html
- AWS docs, "Fanout Amazon SNS notifications to Amazon SQS queues": https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html
- Ivan Cernja, "SNS vs SQS" (Encore, updated 2026-11-05; a vendor post): https://encore.dev/articles/sns-vs-sqs
- Not used: Fowler's "Who Needs an Architect?" PDF, because its text could not be extracted.

6. QUIZ SIZE: 40 (8 sets). Score 4 of 5.
- Breadth: TRUE. The planned body is about 2,300 English words, over 2,000, across six topics.
- Consequence: FALSE. Mistakes here are habits (skipping the cons, stale knowledge) rather than a direct outage or data loss.
- Dependency: TRUE. Modularity (post 3) builds on it in `series.ts`, the "developer to architect" path opens with it, and posts 4, 16 and 19 lean on its trade-off and business-driver habits.
- Several things to judge: TRUE. Weighing options against business weights, telling a real risk from a feared one, choosing what to code.
- Work relevance: TRUE. Every junior developer faces "obvious" design choices and has to keep learning.
- Fallback: if the final English body comes in under 2,000 words, breadth fails and the score drops to 3. That is still 40, but borderline, so re-check after writing.

7. RISKS AND OPEN POINTS
- Book vs web, ring name: the book (and Ford's 2016 post, and radar volumes up to at least Vol. 30, April 2024) call the outer ring "Hold". The current radar (Vol. 35, Nov 2026) and its FAQ call it "Caution". The ring has the same meaning under both names. The post should say this once.
- Book vs web, the topic's downsides: the book counts per-consumer monitoring and separate message formats as weaknesses of a topic, and itself notes this depends on the technology (AMQP). Today's common practice of a topic with one queue per consumer (AWS docs, Encore) removes most of those costs, at the price of more setup. The post presents this as the Third Law's middle option, not as the book being wrong.
- Too close to the book's example: the notification demo reuses the idea of the book's ch. 2 auction topic-vs-queues example. It must stay in Silicon Sandwiches terms with our own events and scoring, never reproduce the book's advantages/disadvantages table, and leave depth to post 12 (event-driven).
- Overlap with post 1: architecture vs design is kept to a recap plus one new figure. Do not reuse `SwaSpectrum`.
- Overlap with other posts: no characteristics list in "Ask the business" (post 4 owns that). No module coupling (post 3 owns that).
- No book figures: the knowledge pyramid and the 20-minute-rule figure are book figures, so they are replaced by our own bar-profile and lamplight figures. Our own personal-radar SVG was skipped because it would sit close to the book's radar figure; the real Thoughtworks screenshots cover radars.
- Unverified numbers: "about 18" board members comes from the Thoughtworks FAQ as of today and may change. The 20 minutes is the authors' rule, not a study. No cost numbers from Encore will be used, since it is a vendor post.
- Hero and elevator photos: candidates only. Wikimedia licence and image quality still to be checked in Step 6.
- Step 3 not done: Khang's own experience (Step 3 questions) has not been collected yet; no personal story is assumed.

---

PROPOSAL: post 4 of 21 (Foundations), `arch-characteristics-defining-and-finding`

## 1. Slug, title, description, tags

- Slug: `arch-characteristics-defining-and-finding`
- Title EN: "Architecture characteristics: what a system must be good at, and how to find it"
- Title VI: "Architecture characteristic: hệ thống phải giỏi ở điểm gì, và tìm ra chúng bằng cách nào"
- Description EN (160 chars): "A requirement becomes architecture only when it changes the system's shape. Three tests to spot one, where the unwritten ones hide, and why you keep only three."
- Description VI (202 chars): "Pokémon GO đón lượng truy cập gấp 50 lần mục tiêu ngay khi ra mắt. Cách nhận ra những yêu cầu không ai ghi ra nhưng quyết định hình dạng hệ thống, và vì sao cuối cùng chỉ nên giữ ba cái quan trọng nhất."
- Category: `system-design`. Tags: `["software-architecture", "architecture-characteristics", "requirements", "trade-offs", "architecture-katas"]`

## 2. Angle

This post is for a developer who has a list of requirements and needs to work out which few of them should shape the system. It works through Silicon Sandwiches line by line: test each line against three questions, bring out the needs nobody wrote down, and cut the list to three.

## 3. Outline

Same layout as post 1: one hero image at the top with no lead-in, then a quote, the hook, four questions, TL;DR, and a Concepts box at the end of every section. The body is about 2,300 English words, roughly 250 to 300 per section.

**Hero (real image):** a side view of the Vasa in the Vasa Museum, Stockholm (Wikimedia Commons, Jules Verne Times Two, CC BY-SA 4.0). Caption idea: a king asked for every feature at once, and the ship rolled over on its first salute. The post comes back to it in the "Pick three" section.

**Quote:** "There are no wrong answers in architecture, only expensive ones." (Mark Richards, quoted in ch. 5)

**Hook (real-world case):** For the Pokémon GO launch, the teams planned for a traffic target (1x) and a worst case of about 5x. Real traffic reached about 50x the target. Every feature worked. What broke was something nobody had written into the feature list: surviving a sudden flood. The four questions:
1. What counts as an architecture characteristic?
2. What are the main kinds?
3. Where do the unwritten ones hide?
4. How many should you keep?

**Intro Concepts box:** Requirement · Capacity (no overlap with post 1's terms)

**Section 1. What vs how well | Làm gì và làm tốt đến đâu**
- **Question:** what is an architecture characteristic, compared with a feature?
- **Kata scene:** "place an order and choose pickup or delivery" (a feature) next to "still taking orders at 12:05 on a Friday" (a capability).
- **Visual (SVG figure 1, `SwaWhatVsHowWell`):** one Silicon Sandwiches order flow drawn twice, side by side. On the left, the steps it does. On the right, the conditions it must survive. This is my own layout, not the book's triangle.
- **Also covered:** why the book avoids "non-functional requirement" and "quality attribute": the first sounds unimportant, and the second sounds like something checked after the fact.
- **Concepts:** Architecture characteristic · Problem domain

**Section 2. Three tests | Ba câu hỏi sàng lọc**
- **Question:** when does an "-ility" earn a place in the architecture?
- **The three tests:** it is about how the system works, not what it does; it changes the system's structure; the system fails without it.
- **Kata scene:** security for Silicon Sandwiches. Payment goes through a third-party processor, so good coding habits are enough and security is a design concern. Scalability is different: no clever code lets one program grow past a certain point. Security in microservices, where it needs a hardened service, is the counter-example.
- **DEMO 1 (`SwaThreeTests`, in `<DemoFrame>`), "Architecture, design, or drop it?":** the reader picks a candidate card and answers three yes/no toggles. The card then lands in one of three bins: Architecture, Design, or Leave out. Each result shows a short explanation. Cards come from Silicon Sandwiches (scalability, i18n, usability for low-cost staff, payment security, customizability) plus two from other domains (low latency at a trading firm, data integrity in a clinic app). The second group is there so the reader practises the rule, not the example. The logic lives in a plain `.ts` model so `node --test` can check it.
- **Concepts:** Structural change · Coding hygiene

**Section 3. Four families | Bốn nhóm characteristic**
- **Question:** what kinds are there, and is there an official list?
- **Content:** operational, structural, cloud and cross-cutting characteristics, each explained in plain words with one Silicon Sandwiches example. ISO/IEC 25010 is the formal list. The book drops "functional suitability" because it is the reason to build the software, not a capability.
- **Visual (SVG figure 2, `SwaCharacteristicFamilies`):** Silicon Sandwiches' own candidates sorted into the four families. Only kata items appear, so it does not copy the book's Tables 4-1 to 4-4.
- **Real image 2:** screenshot of the ISO/IEC 25010 overview on quality.arc42.org, showing its nine characteristics.
- **Concepts:** Operational characteristic · Structural characteristic. Cloud and cross-cutting are explained in table cells, so the box stays at two terms.

**Section 4. Said and unsaid | Nói ra và không nói ra**
- **Question:** where do the unwritten characteristics hide?
- **Content:** explicit vs implicit characteristics. "Thousands, perhaps one day millions" never says "scalability", but that is what it means. Sandwich orders spike at mealtimes, which means elasticity. A trading firm never writes "low latency" because everyone there already knows it.
- **Real-world case returns:** Pokémon GO. The 5x worst case was written down. The 50x burst and the retry stampede afterwards were not (Google Cloud blog and the SRE workbook).
- **Real image 3:** the Pokémon GO traffic chart from Google Cloud's post (1x target, 5x worst case, 50x actual).
- **Visual (SVG figure 3, `SwaLunchRush`):** Silicon Sandwiches orders over one day (lunch and dinner spikes) next to a slow climb over months. Growth over months is scalability; one sudden spike is elasticity. The data comes from a seeded generator. The assumption goes inside the caption sentence, for example "say a shop takes …".
- **Concepts:** Implicit characteristic · Elasticity (scalability was defined in post 1's context; here it is set against elasticity)

**Section 5. Business talk | Dịch lời của business**
- **Question:** how do you turn what stakeholders say into characteristics?
- **Content:** the "lost in translation" problem. A business goal such as "launch before the competitor" is really agility, and agility is made of deployability, testability and modularity. Picking only one of the three is "forgetting the flour". A short paraphrase of the book's end-of-day fund-pricing example shows that "finish on time" is more than performance.
- **Visual (SVG figure 4, `SwaCompositeTree`):** one goal split into the parts you can measure. It shows a single example and does not reproduce Table 5-1.
- **Forward link:** post 5 covers how to measure each part.
- **Concepts:** Domain concern · Composite characteristic

**Section 6. Reading the brief | Đọc đề Silicon Sandwiches**
- **Question:** what do you get when you test every line of a real brief? This section owns the full kata analysis.
- **Kata scene:** the brief, paraphrased line by line, with the book's verdict on each:
  - order and choose pickup or delivery: nothing special;
  - outside map services: a reliability risk, but don't over-specify; if traffic data is down, show the time without it;
  - mobile access: a mobile-friendly web app with fast page loads, checked with UX;
  - national and local promotions: customizability, which can be built in the architecture (microkernel, post 10) or in the design (Template Method);
  - payment: minimal security;
  - franchise owners: feasibility, so a simple architecture;
  - overseas expansion: i18n, handled by design;
  - low-cost staff: usability, handled by design;
  - implicit: availability and stability;
  - define performance together with scale.
- **Visual (SVG figure 5, `SwaKataDecoder`):** brief lines on the left, arrows to a characteristic or to "design only" / "nothing" on the right. The red accent marks the five that survive.
- **Callout (warning):** "Don't build in brittleness": a map service that is down must not take the order page with it.
- **Concepts:** Graceful degradation · Feasibility

**Section 7. Pick three | Chỉ giữ ba**
- **Question:** why keep the list short, and how do you choose?
- **Content:**
  - each characteristic costs design, build and maintenance work;
  - they pull on each other like helicopter controls (security slows things down);
  - ask stakeholders which they want and the answer is "All of them!";
  - the book's worksheet has seven slots plus an "others considered" area, and stakeholders tick a top three in any order instead of a full ranking;
  - ask which one you would drop first (for Silicon Sandwiches the book says customizability or performance);
  - the Vasa as the price of over-specifying, linking back to the hero;
  - aim for the least worst architecture, and make it easy to change.
- **DEMO 2 (`SwaTopThree`, in `<DemoFrame>`), "Fill seven slots, keep three":** the reader drags Silicon Sandwiches candidates into seven slots and ticks three. A plain cost bar grows with each slot. A tension note appears when two picks pull against each other, for example security with performance, or customizability with performance. The reader then sees the book's reasoning about what to drop. There is no single right answer. Feedback explains the trade-off and does not grade.
- **Visual:** a short table of what each extra characteristic costs.
- **Concepts:** Over-specifying · Least worst architecture

**Key takeaways** (5 bullets). **Review questions** (5 why/what-breaks questions, each naming the section that answers it).

**Visual totals:**
- SVG figures: 5 (`SwaWhatVsHowWell`, `SwaCharacteristicFamilies`, `SwaLunchRush`, `SwaCompositeTree`, `SwaKataDecoder`)
- Demos: 2 (`SwaThreeTests`, `SwaTopThree`)
- Real visuals: 3 (Vasa hero, ISO 25010 screenshot, Pokémon GO traffic chart). An optional 4th is a public-domain helicopter-cockpit photo for the controls metaphor; I didn't find a suitable one on Commons yet.

## 4. Real-world case

**Pokémon GO launch, 2016.** Niantic and Google planned for a 1x traffic target with about 5x as the worst case. Within 15 minutes of the Australia/New Zealand launch, traffic was past expectations, and it reached about 50x the target. Google's reliability engineers added capacity, the team moved to a newer GKE version that could add more than a thousand nodes, and swapped in the HTTP/S load balancer. The SRE workbook adds what happened later during the load-balancer move: true demand was 200% above what had been observed. Clients retried in lockstep and pushed spikes to 20x the previous global peak. The fixes were rate limits on the load balancer and client backoff with jitter.

**Why it fits:** it shows the two ideas of chapter 5 in real life. Scalability and elasticity are different things. And the characteristic that decided the launch was never in the feature list: only "how many users" was written down.

**Sources read:**
- https://cloud.google.com/blog/products/containers-kubernetes/bringing-pokemon-go-to-life-on-google-cloud (Luke Stone, 2016-09-30)
- https://sre.google/workbook/managing-load/ (section "Case study: Pokémon GO on GCLB")

## 5. Sources

**Book:** *Fundamentals of Software Architecture* (2nd ed.), Mark Richards and Neal Ford, ch. 4 and 5. I read the skill chapter files, and checked the kata text, the three criteria, the Silicon Sandwiches analysis, the "least important" passage, the worksheet, the top three and the Vasa against `books/fosa/full_text.txt`, lines 2613–2880 and 3380–3814.

**Web sources read and planned for use:**
- Google Cloud blog, "Bringing Pokémon GO to life on Google Cloud": https://cloud.google.com/blog/products/containers-kubernetes/bringing-pokemon-go-to-life-on-google-cloud
- Google SRE Workbook, "Managing Load" (Pokémon GO case study): https://sre.google/workbook/managing-load/
- arc42 Quality Model, ISO/IEC 25010 page: https://quality.arc42.org/standards/iso-25010
- iso25000.com, ISO/IEC 25010 overview: https://iso25000.com/index.php/en/iso-25000-standards/iso-25010
- InformIT, excerpt from *Continuous Architecture in Practice* (Erder, Pureur, Woods), on quality attribute scenarios: https://www.informit.com/articles/article.aspx?p=3128836&seqNum=3. It backs the point that an attribute name alone ("must be scalable") says too little. Optional; the measurement detail belongs to post 5.
- Wikimedia Commons, Vasa lateral view (hero): https://commons.wikimedia.org/wiki/File:Lateral_view_of_the_Vasa_ship,_Vasa_Museum,_Stockholm,_Sweden_julesvernex2.jpg

**Read but not used:** developertoarchitect.com/resources.html (the worksheet download page), en.wikipedia ISO/IEC 25010 (covers only the 2011 edition).

## 6. Quiz size: 40 (5 of 5 criteria)

- **Breadth: yes.** Two chapters and many concepts: three tests, four families, explicit vs implicit, composites, translating business goals, the full kata analysis, top three, least worst.
- **Consequence: yes.** Picking the wrong characteristics leads to the wrong style later (posts 8 to 15 choose styles from these). Missing an implicit one is how launches like Pokémon GO's fail.
- **Dependency: yes.** In `series.ts`, post 5 (governance) builds on this post, and it is in 3 of the 4 reading paths (read it all, picking a style, interview).
- **Several things to judge: yes.** Architecture or design or drop, explicit or implicit, which part of a composite, which three to keep, graceful degradation vs reliability.
- **Work relevance: yes.** Reading a brief or ticket and spotting what really drives the design is everyday work for a junior developer.

## 7. Risks and open points

1. **Book vs web, ISO list.** The book's reworded ISO list uses the 2011 names (usability, portability) and has no safety. ISO/IEC 25010:2023, as listed on arc42 and iso25000.com, has nine characteristics: usability became "interaction capability", portability became "flexibility", and safety appears. The post should say the standard was updated after the list the book uses. I could not open iso.org (403), so I could not confirm the 2023 publication date from ISO itself.
2. **Book vs web, terms.** The book rejects "non-functional requirements" and "quality attributes". ISO, the SEI and most teams still use them. The post uses the book's term and names the others once, so readers can search for them.
3. **Silicon Sandwiches top three.** The book never ticks a top three for this kata. It only lists the survivors (scalability, elasticity, performance, availability/stability, customizability) and says customizability or performance would go first. Any top three in the post or the quiz has to be framed as the reader's reasoned pick, not as the book's answer. Demo 2 should not grade it.
4. **Pokémon GO numbers.** The two sources describe the baseline differently. The Google blog says 1x target, about 5x worst case, 50x actual. The SRE workbook says they load-tested to 5x the most optimistic estimate and real traffic was nearly 50x that estimate. Third-party user counts differ again. Use Google's 1x/5x/50x wording and attribute it. Do not cite user counts.
5. **Figure-copy risk.** The book has scalability and elasticity graphs (Figs 5-1 and 5-2), the triangle (Fig 4-2), Tables 4-1 to 4-4, Table 5-1 and the worksheet (Fig 5-3). `SwaLunchRush` must use its own data and layout: one Silicon Sandwiches day next to months of growth, not two generic curves. `SwaCompositeTree` shows a single goal, not the translation table. Don't screenshot the developertoarchitect worksheet: it is effectively Fig 5-3 and its licence is not stated.
6. **Image licences.** The Vasa hero is CC BY-SA 4.0, not public domain like post 1's images. It needs the credit the author asks for: "Photo: Jules Verne Times Two / julesvernex2.com / CC-BY-SA-4.0". Khang should OK share-alike, or I pick a public-domain Vasa image instead. The Pokémon GO chart and the arc42 screenshot are copyrighted pages, used with attribution like the Fowler screenshot in post 1.
7. **Vasa facts.** Only the book's account is verified (built 1626–1628, two decks, cannons twice the usual size, capsized on its salute, raised in 1961). Britannica returned 403. Other secondary sources disagree on the death toll, so the post gives no casualty number.
8. **Overlap.** Post 1 already mentions the lunch rush and the map service; this post goes deeper and doesn't repeat it. Measurement (percentiles, fitness functions) is left to post 5, the architecture quantum to post 6, and microkernel to post 10. "Design vs architecture" was defined in post 1 and is only reused here.

---

PROPOSAL: post 3 of 21, `arch-modularity-cohesion-coupling-connascence` (act Foundations, book ch. 3, kata Silicon Sandwiches (borrowed))

## 1. Slug, title, description, tags
- Slug: `arch-modularity-cohesion-coupling-connascence`
- Title EN: "Cohesion, coupling and connascence: how parts of your code depend on each other"
- Title VI: "Cohesion, coupling và connascence: các phần trong code phụ thuộc nhau ra sao"
- Description EN (175 chars): "What belongs together in your code, and how tightly may the parts depend on each other? Cohesion, coupling metrics and connascence, worked on a sandwich chain's ordering code."
- Description VI (189 chars): "Đoạn code nào nên nằm chung, và các phần được phép phụ thuộc nhau chặt tới đâu? Bài này giải thích cohesion, các chỉ số coupling và connascence qua code đặt món của một chuỗi bánh sandwich."
- Category: `system-design`. Tags: `["software-architecture", "modularity", "coupling", "connascence"]`

## 2. Angle
For a developer in their first two years: when the Silicon Sandwiches ordering code is split into Orders, Promotions, Payment and Delivery, how do you tell which code belongs together, measure how much each module depends on the others, and name each dependency precisely enough to know which ones to fix first?

## 3. Outline
The kata scene (paraphrased, not copied from the book) is the code of the sandwich chain's online ordering system. It has four main modules, `Orders`, `Promotions`, `Payment` and `Delivery`, plus a small `Menu`. The post stays on how these modules depend on each other in code. Deriving the architecture characteristics is left to post 4, and general trade-off thinking to post 2.

**Intro (no heading) | Mở bài**
- Question: why can a change in one small piece of code break code far away from it?
- Scene/hook: open with left-pad, the real case (one tiny package was removed and thousands of builds failed). Then turn to Silicon Sandwiches: changing how one local promotion works makes the payment total wrong.
- Visuals: a hero visual metaphor at the top with no lead-in text. Candidate: a Wikimedia Commons photo of a Jenga tower in the middle of a game, where one block holds up many others. I have not picked a specific file yet; that happens in Step 6. After the hero, a short attributed Constantine quote as the book cites it ("Attempting to divide a cohesive module would only result in increased coupling and decreased readability."), then a TL;DR Callout.
- Concepts box: **Module** (a group of related code with a name, such as a package or folder); **Dependency** (code A uses code B, so a change in B can break A).

**## Modules and size | Module và kích thước**
- Question: what is modularity, and why does it get worse unless someone works on it?
- Scene: the first version of the ordering code is one folder. Three ways to split it: keep it as one blob, split it into four modules, or split it into about twenty tiny pieces. Splitting into tiny pieces creates more connections between the pieces. This is the book's "embrace modularity, but beware of granularity" idea, paraphrased. The entropy analogy goes in plainly: code drifts toward disorder unless someone keeps it in order.
- Visual: **SVG figure 1** `SwaGranularityCuts`, the same ordering code cut three ways, with a count of the arrows between pieces under each cut.
- Concepts box: **Modularity**; **Granularity**.

**## What belongs together | Cái gì nên nằm chung**
- Question: should "apply promotion to an order" live in `Orders` or in `Promotions`? The test is the book's question, used in a new setting: if we split these two apart, would they have to keep calling each other to do anything useful? I adapt the book's "it depends" worked example to the kata and do not reuse its Customer Maintenance example.
- Visuals: **SVG figure 2** `SwaCohesionScale`, the cohesion types from best to worst (functional, sequential, communicational, procedural, temporal, logical, coincidental), each with our own kata example. For instance, `SandwichUtils` is the coincidental grab bag, and `PromotionRules` is functional. **SVG figure 3** `SwaLcomSplit`, a kata class `OrderHelper` whose methods split into a group that uses `cart` and a group that uses `driver`. It is drawn before and after the class is split in two. LCOM is explained in plain words only, with no formula (see risks).
- Concepts box: **Cohesion**; **LCOM (Lack of Cohesion in Methods)**.

**## Who depends on whom | Ai phụ thuộc vào ai**
- Question: how do you count dependencies?
- Scene: `Payment` is called by `Orders` and `Delivery` (for tips). `Orders` calls `Menu`, `Promotions` and `Payment`. Count the incoming and outgoing arrows for each module. Memory aid: the "e" in efferent stands for "exit".
- Visuals: **SVG figure 4** `SwaKataDependencyMap`, the five modules with arrows and a Ca/Ce count next to each one. **Real visual**: xkcd 2347 "Dependency" (the tower of blocks resting on one small piece maintained by one person). It sets up left-pad and shows a module with very high Ca.
- Concepts box: **Afferent coupling (Ca)**; **Efferent coupling (Ce)**.

**## Stable or easy to change | Ổn định hay dễ đổi**
- Question: what do the two ratios say about a module?
- Scene: formulas checked against full_text.txt, Equations 3-3 and 3-4. A = Σ abstract elements / (Σ concrete + Σ abstract); I = Ce / (Ce + Ca). Applied to the kata: `Payment` has many callers, so its I is low and it is risky to change. `Orders` calls many modules, so its I is high and it breaks when those modules change. Adding a `DiscountPolicy` interface makes `Promotions` more abstract.
- Visual: inline worked numbers in a small table, not a figure.
- Concepts box: **Instability (I)**; **Abstractness (A)**.

**## The main sequence | Đường main sequence**
- Question: what is a healthy mix of A and I?
- Scene: D = |A + I − 1| (Equation 3-5, checked). The zone of pain (concrete and depended on by many) and the zone of uselessness (abstract and used by nobody). Closing paragraph: these numbers show how the code is built, never why it was built that way. This is the Second Law from post 1. Complexity metrics also cannot tell whether code is complex because the problem is complex. A Callout covers this; no new terms.
- **DEMO 1** `SwaCouplingMetrics` (in DemoFrame "Move the arrows, watch the numbers"): the reader turns kata dependencies on and off (for example, does `Promotions` call `Orders`, or `Orders` call `Promotions`?) and adds or removes the `DiscountPolicy` interface. A live table recomputes Ca, Ce, I, A and D for each module. A plot shows each module as a dot on an A–I chart with the line A + I = 1 and the two zones. The logic lives in `swa-demo-model.ts` so `node --test` can test it.
- Concepts box: **Distance from the main sequence (D)**; **Zone of pain**. The zone of uselessness is described in the same bullet.

**## The left-pad afternoon | Buổi chiều left-pad**
- Question: what does very high afferent coupling look like in real life?
- Scene: the real case (section 4). Tied back to the kata: which Silicon Sandwiches module is its "left-pad"?
- Visuals: **SVG figure 5** `SwaLeftPadTimeline`, a timeline: 22 Mar 2016 shortly after 2:30 PM PT, 273 packages unpublished, a copy republished within 10 minutes but builds still failing on exact version pins, `0.0.3` restored 4:05–4:55 PM, about 2.5 hours in total. **Real visual**: a screenshot of the npm blog post-mortem.
- Concepts box: **Package registry**; **Transitive dependency** (a dependency of your dependency).

**## Naming the coupling | Gọi đúng tên sự phụ thuộc**
- Question: "they are coupled" is vague. How do you say exactly how?
- Scene: kata code for each static form. Name: `calculateTotal`. Type: `Money` vs `float`. Meaning: `status == 3` means "out for delivery". Position: `createPayment(orderId, amount, tip)` called with amount and tip swapped. Algorithm: `Orders` and `Payment` must round the total the same way. Refactor Meaning into Name with a named constant.
- **DEMO 2** `SwaConnascenceRefactor` (in DemoFrame "Name it, then weaken it"): the reader sees five or six short kata snippets. For each one they pick the form of connascence, then press "Refactor" to see the weaker form (Meaning to Name, Position to a named-parameters object). A locality toggle ("same module" or "across modules") changes the verdict from "fine here" to "fix this first". The last part also feeds into the next two sections.
- Real visual (optional fourth or fifth): a screenshot of connascence.io.
- Concepts box: **Connascence**; **Static connascence**.

**## Coupling you only see at runtime | Phụ thuộc chỉ lộ ra khi chạy**
- Question: which dependencies can you not see by reading the code?
- Scene: Execution: `Delivery.assignDriver` must run before `Delivery.quote`. Timing: two drivers accept the same order at the same moment. Values: the order total is stored in both the Orders database and the Payment database and must change together. Identity: two modules share one queue of orders.
- Visual: none new (budget). Possibly a small inline code block.
- Concepts box: **Dynamic connascence**; **Strength** (how hard it is to find and refactor; static forms are weaker than dynamic ones).

**## Strength, locality, degree | Độ mạnh, khoảng cách, phạm vi**
- Question: which coupling do you fix first?
- Scene: Page-Jones's three guidelines and Weirich's two rules (Rule of Degree, Rule of Locality), paraphrased. Strong coupling inside `Payment` is fine; the same coupling between `Orders` and `Payment` is a smell. Points forward to bounded contexts and the quantum (post 6) and to components (post 7).
- Visual: **SVG figure 6** `SwaStrengthLocalityGrid`, a 2D grid with strength (weak to strong) on one axis and distance (same function, same module, other module, other service) on the other. The kata examples are placed in cells and the "fix first" corner is red. I chose a grid on purpose so it does not redraw the book's strength figure (Fig 3-5).
- Concepts box: **Locality**; **Degree**.

**## Key takeaways | Điểm rút ra** and **## Review questions | Câu hỏi ôn tập**

Totals: 6 SVG figures, 2 demos. Real-world visuals: hero, xkcd 2347, npm blog screenshot, connascence.io screenshot, so 4, plus an optional Weirich talk embed. Target is about 2,400 English words.

## 4. Real-world case
The npm left-pad incident (22 March 2016). After a naming dispute, the author unpublished his `kik` package and 272 others, 273 in total. One of them was `left-pad`, and builds failed for "many thousands of projects", with npm seeing "hundreds of failures per minute". A copy was republished within ten minutes, but chains pinned to `0.0.3` exactly kept failing. npm restored the original `0.0.3` from backup between 4:05 and 4:55 PM PT, about 2.5 hours in all. Afterwards npm made unpublishing harder when other packages depend on a package, and added placeholder packages.

Why it fits: it is the clearest public example of very high afferent coupling on a tiny, concrete module, the low-I, low-A corner of the zone of pain, and of transitive dependencies. Connascence of Name and of Identity also show up across a package boundary, the furthest locality there is.

Source read: https://blog.npmjs.org/post/141577284765/kik-left-pad-and-npm

## 5. Sources
- Book: Richards & Ford, *Fundamentals of Software Architecture* 2nd ed., Ch. 3 (skill file `~/.agents/skills/fosa/chapters/ch03-modularity.md`). I checked the exact formulas in `books/fosa/full_text.txt` lines ~2030–2480: LCOM v1 (Eq 3-1), LCOM96b (Eq 3-2), A (Eq 3-3), I (Eq 3-4), D (Eq 3-5), connascence forms and properties.
- Read:
  - npm blog, "kik, left-pad, and npm": https://blog.npmjs.org/post/141577284765/kik-left-pad-and-npm
  - Connascence.io (forms, strength/degree/locality), CC BY-SA 3.0: https://connascence.io/ and https://connascence.io/strength.html
  - Gregory Brown, "Connascence as a software design metric", Practicing Ruby (2011), refactoring toward Name, and the Weirich talk origin: https://practicingruby.com/articles/connascence
  - Wikipedia, "Software package metrics" (Ca, Ce, I, A, D definitions): https://en.wikipedia.org/wiki/Software_package_metrics
  - Wikipedia, "Cohesion (computer science)" (types and order, Constantine): https://en.wikipedia.org/wiki/Cohesion_(computer_science)
  - xkcd 2347 "Dependency", CC BY-NC 2.5: https://xkcd.com/2347/
- Tried but could not read: Martin's 1994 paper "OO Design Quality Metrics" (USP mirror refused the connection). I will not cite it.

## 6. Quiz size: 40 (4 of 5 criteria)
- Breadth: TRUE. 9 content sections (8 or more) and about 2,400 words.
- Consequence: FALSE. Bad coupling is costly but slow to hurt; it is not a money, safety or data-loss topic in itself.
- Dependency: TRUE. Posts 5 (fitness functions enforce these metrics), 6 (quantum and bounded context come from connascence locality), 7 (components), 8 (monolith vs distributed: coupling across the network) and 9 (modular monolith) build on it.
- Several things to judge: TRUE. Seven cohesion types, five metrics, nine connascence forms and three properties, each to be judged in kata code.
- Work relevance: TRUE. Readers use this directly in code review and refactoring every week.
→ **40 questions (8 sets)**, domain `human`.

## 7. Risks and open points
1. **Book example vs its own formula (Abstractness).** The formula counts abstract and concrete *artifacts* (classes, interfaces). The book's "5,000 lines in one `main()`" example uses lines ("numerator 1, denominator 5,000"). The post will explain A by counting classes and interfaces, and not repeat the lines example.
2. **LCOM.** The book's wording for LCOM v1 ("Q decreases by 1 for methods that do share…") does not match the usual Chidamber–Kemerer definition (P and Q are *pairs* of methods), and the book itself skips Eq 3-2. The post explains LCOM in plain words only ("groups of methods that share no fields") and shows no formula. That avoids an error we cannot verify.
3. **Instability: book vs web framing.** The book says high I "breaks more easily when changed", because of many outgoing calls. Wikipedia and Martin's usage say I = 0 is "completely stable", meaning hard to change because many depend on it. The two do not contradict each other, but the post must say both sides: high I means the module is easy to change *and* affected by what it calls; low I means many depend on it, so change it carefully. Wikipedia notes one online tutorial gets I wrong; I did not read the original *Agile Software Development* p. 262.
4. **Strength order.** The full weakest-to-strongest order (Name < Type < Meaning < Position < Algorithm < Execution < Timing < Values < Identity) appears only in the book's Figure 3-5, which we must not redraw. Connascence.io confirms only that Name is weakest, Meaning is stronger than Name, and static forms are weaker than dynamic ones. Practicing Ruby gives Name as weakest and Identity as strongest. The post states the order in prose (paraphrased) and uses the strength × locality grid instead of a ladder. Naming: the book says "Values", connascence.io says "Value"; use the book's word.
5. **Figure overlap.** An A–I plot with the main sequence and two zones is Martin's standard chart, but the book has it as Figs 3-2 to 3-4. Demo 1 must look clearly different: interactive, plotting kata modules, with our own labels and no copied layout. Figure 3 (LCOM split) uses one kata class drawn before and after, not the book's X/Y/Z three-class layout.
6. **Unverified visuals.** The Jenga hero photo is a candidate only; the file and licence get checked in Step 6. xkcd is CC BY-NC 2.5: fine for a non-commercial personal blog with credit, but Khang should confirm he is fine with NC. I did not confirm a YouTube recording of Weirich's talk; the ETE 2012 "Connascence Examined" is listed by Chariot Solutions and Class Central. It is optional, and I will cite it only if fetched.
7. **left-pad numbers.** Only the npm blog numbers are used (273 packages, 2.5 hours, 10 minutes, 4:05–4:55 PM). Common claims such as "11 lines of code" or download counts are not in the source I read and are left out.
8. **Scope with other posts.** The posts proposed in parallel for posts 2 and 4 also use Silicon Sandwiches. This post uses only code modules and their dependencies, with no characteristics list and no "it depends" trade-off lesson beyond one link back to post 1's Second Law.
9. **Word budget.** Nine content sections at about 2,500 words is tight. If it runs over, merge "Coupling you only see at runtime" into "Naming the coupling".