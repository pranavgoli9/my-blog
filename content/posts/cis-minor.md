---

title: "Reflections from the CIS Minor"

date: "2026-12-13"

---

I recently finished my Computer & Information Science (CIS) minor at Penn. I major in Economics and have no aspirations in SWE. Regardless, I decided to pursue the minor because (1) I decided against studying abroad and needed to fill the time, (2) I wanted to take a truly challenging class and felt that I had not yet done so, and (3) I enjoy solving problems that require a lot of thinking but not much algebraic computation. Completing the minor took me three semesters. I took CIS 1200 (Intro to Programming), CIS 1600 (Discrete Math), CIS 1210 (Data Structures & Algorithms), CIS 2210 (Intro to Artificial Intelligence), and CIS 5450 (Big Data Analytics).

To caveat, the minor is in no way comprehensive and is very much an introduction to computer science; I do not consider myself proficient or well-versed by any means. In many realms, I now realize I know less than I thought.

My favorite class (in both the minor and at Penn) was CIS 1600 with Tannen. I thoroughly enjoyed the logical basis of the class, and found several pragmatic applications of the content we learned. Every problem was essentially a brain teaser, and very rarely was brute-force computation the way forward. I found graph theory particularly interesting and intuitive, and struggled more with probability (though I found it equally interesting).

My biggest takeaways from 1600/1210 were threefold:

## 1. It is easy to conflate “rough” understanding and true understanding

I learned this the hard way on my first 1210 midterm. Often, a proof/lemma makes intuitive sense, but it is very difficult to rigorously explain the “why.” Understanding this requires starting from zero and building up from known (or previously proven) truths. Although the proofs for these foundational algorithms follow recognizable patterns, I was still caught off guard when starting the class. This required a lot of effort and practice to get used to, but allowed me to further appreciate the beauty of some truly fascinating topics from 1210. Some favorites:

- **Dijkstra's Algorithm:** Finds shortest paths in a graph with nonnegative edge weights by repeatedly finalizing the unvisited vertex closest to the source and updating its neighbors' distances. The proof shows that, if every earlier pick was correct, any other path to the chosen vertex can't be shorter.
- **Cut Property:** When trying to find a minimum spanning tree in a connected, uniquely edge-weighted graph, across any nonempty cut (S, V − S), the lightest edge across that cut belongs to the MST. The strength of that statement is fascinating.
- **AVL Trees:** A binary search tree where every node's subtrees differ in height by at most 1, limiting the height to O(log n). Rebalancing rotates the lowest unbalanced node and its two taller descendants, which relinks a constant number of pointers, so each rebalancing step is O(1).
- **Quicksort:** An algorithm that sorts an array in place by picking a pivot, partitioning the other elements around it, and recursively sorting each side. Using Select to pick the median as the pivot guarantees O(n log n) time.

## 2. Writing concisely while maintaining rigor is difficult

I’ve repeatedly discovered that attempting to codify your understanding of something in writing is often how you find out that you don’t fully understand it. Having to write something forces you to abandon hand-wavy explanations and commit to absolute statements. Often, you understand the intuition behind something, but do not truly understand how it works. Being concise, while not necessary, is equally difficult. On tests, it is easy to lose points by omitting a sentence that seemed obvious. It is just as easy to write superfluous information that has no bearing on the proof. “I have made this longer than usual because I have not had time to make it shorter.” — Blaise Pascal

## 3. “Learning is not supposed to be fun”

It is safe to say that for the majority of 1210, I did not enjoy the process. My performance on the first midterm was the worst of my academic career (significantly below the mean), and it made me dread the rest of the class. When studying for the first midterm, I relied on Claude to explain concepts. For the second midterm and the final, I chose to read the course textbook and only turned to Claude as a last resort. I found that the ease of learning with AI hampered my retention. Another way of looking at it: the friction of studying without AI is where I experienced the best, most confident understanding of the material. In both “experiments,” I studied for roughly the same amount of time and attended the same proportion of lectures, but experienced very different outcomes. I now believe that the struggle itself is where the learning happens.

I find this very relevant to an [old tweet](https://x.com/karpathy/status/1756380066580455557) by OpenAI cofounder Andrej Karpathy:

> There are a lot of videos on YouTube/TikTok etc. that give the appearance of education, but if you look closely they are really just entertainment. This is very convenient for everyone involved : the people watching enjoy thinking they are learning (but actually they are just having fun). The people creating this content also enjoy it because fun has a much larger audience, fame and revenue. But as far as learning goes, this is a trap. This content is an epsilon away from watching the Bachelorette. It's like snacking on those "Garden Veggie Straws", which feel like you're eating healthy vegetables until you look at the ingredients.
>
> Learning is not supposed to be fun. It doesn't have to be actively not fun either, but the primary feeling should be that of effort. It should look a lot less like that "10 minute full body" workout from your local digital media creator and a lot more like a serious session at the gym. You want the mental equivalent of sweating. It's not that the quickie doesn't do anything, it's just that it is wildly suboptimal if you actually care to learn.
>
> I find it helpful to explicitly declare your intent up front as a sharp, binary variable in your mind. If you are consuming content: are you trying to be entertained or are you trying to learn? And if you are creating content: are you trying to entertain or are you trying to teach? You'll go down a different path in each case. Attempts to seek the stuff in between actually clamp to zero.
>
> So for those who actually want to learn. Unless you are trying to learn something narrow and specific, close those tabs with quick blog posts. Close those tabs of "Learn XYZ in 10 minutes". Consider the opportunity cost of snacking and seek the meal - the textbooks, docs, papers, manuals, longform. Allocate a 4 hour window. Don't just read, take notes, re-read, re-phrase, process, manipulate, learn.
>
> And for those actually trying to educate, please consider writing/recording longform, designed for someone to get "sweaty", especially in today's era of quantity over quality. Give someone a real workout. This is what I aspire to in my own educational work too. My audience will decrease. The ones that remain might not even like it. But at least we'll learn something.
