---
draft: true
order: 1
title: the bot that got worse with practice
about: tangkap
demo: /play/tangkap/
line: we let a bot teach itself to catch ketupat. halfway through, it forgot how.
fig: curve
caption: average score after each batch of practice, tested on 60 rounds the bot had never seen. the dip is around round 2,000.
---
Tangkap is a game about catching ketupat. You need someone to play against, and we didn't want to fake it with a rival who just rolls dice.

So the rival learns. Its brain is 217 numbers. It looks at what's falling and decides: left, right or stay. Nobody tells it what a ketupat is.

**How it practises.** Make 80 slightly different brains. Let each one play five rounds. Keep the best 12, mix them, change them a little, and go again. That's all it does, 110 times over.

**What went wrong.** After 1,200 rounds it averaged 26 points. After 2,000 rounds it averaged 13.6. It had practised more and become half as good. Our best guess is that it found a trick that worked on the rounds it was practising, and the trick was bad everywhere else.

We didn't fix that. We let it carry on, and it climbed back out. The one you can play against as "champion" had 35,600 rounds and averages 38.6.

**The part we like.** The bad version was useful. A rival you can't beat is no fun, so the "student" you meet first is the one from 1,200 rounds, back when it was still making silly mistakes.

**What we'd do next time.** Test on unseen rounds from the first day. If we had only looked at its practice scores, we'd have thought it was improving the whole time.
