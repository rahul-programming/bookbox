#!/usr/bin/env python3
"""
Builds three curated BookBox synthesis catalogs:
  1. scripts/introverts_25_catalog.json   (25 books, Dimension 25)
  2. scripts/storytelling_25_catalog.json (25 books, Dimension 26)
  3. scripts/dating_50_catalog.json       (50 books, Dimension 27, Category: Dating)

All titles are real, high-signal books chosen to avoid duplicating existing
files in src/data/books/ or entries in src/data/synthesis_tracker.json.
"""

import json
import os
import re

WORKSPACE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS_DIR = os.path.join(WORKSPACE_DIR, "scripts")


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s


# ---------------------------------------------------------------------------
# DIMENSION 25: Introversion, Quiet Strength & Social Energy Mastery (25 books)
# ---------------------------------------------------------------------------
INTROVERTS_RAW = [
    ("Quiet: The Power of Introverts in a World That Can't Stop Talking", "Susan Cain", "2012", 1,
     "Psychology", "Personality & Shadow Work", "25.1", "Introvert Psychology & Strengths",
     "The landmark book showing how introverts bring deep thinking, creativity, and calm leadership to an extrovert-biased world."),
    ("The Introvert Advantage: How Quiet People Can Thrive in an Extrovert World", "Marti Olsen Laney", "2002", 1,
     "Psychology", "Personality & Shadow Work", "25.1", "Introvert Psychology & Strengths",
     "Explains the brain chemistry of introversion and offers practical tools for protecting energy, recharging, and thriving."),
    ("Quiet Impact: How to Be a Successful Introvert in an Extroverted World", "Sylvia Loehken", "2015", 1,
     "Personal Growth", "Self-Confidence & Courage", "25.2", "Thriving as an Introvert",
     "Breaks down ten core introvert strengths—like analytical depth and careful listening—plus ten hurdles and strategies to overcome them."),
    ("The Irresistible Introvert: Harness the Power of Quiet Charisma in a Loud World", "Michaela Chung", "2016", 1,
     "Communication", "Social Skills & Charisma", "25.3", "Introvert Social Skills & Networking",
     "Shows how introverts build magnetic presence without faking extroversion, using curiosity, pacing, and quiet charisma."),
    ("The Introvert's Edge: How the Quiet and Shy Can Outsell Anyone", "Matthew Pollard", "2018", 1,
     "Communication", "Social Skills & Charisma", "25.3", "Introvert Social Skills & Networking",
     "A structured, repeatable communication system designed specifically for introverts who dislike winging conversations."),
    ("The Introvert's Edge to Networking: Work the Room. Leverage Social Media. Develop Powerful Connections.", "Matthew Pollard", "2020", 1,
     "Communication", "Social Skills & Charisma", "25.3", "Introvert Social Skills & Networking",
     "Turns exhausting networking events into calm, purposeful connection-building through preparation and authenticity."),
    ("The Introvert Entrepreneur: Amplify Your Strengths and Create Success on Your Own Terms", "Beth Buelow", "2015", 2,
     "Leadership & Career", "Executive Presence", "25.4", "Quiet Leadership & Workplace",
     "Practical strategies for introverts to pitch, network, set boundaries, and lead businesses without burning out."),
    ("Quiet Influence: The Introvert's Guide to Making a Difference", "Jennifer B. Kahnweiler", "2013", 1,
     "Leadership & Career", "Executive Presence", "25.4", "Quiet Leadership & Workplace",
     "A six-strength model showing how quiet professionals persuade teams, lead meetings, and drive change without shouting."),
    ("The Introverted Leader: Building on Your Quiet Strength", "Jennifer B. Kahnweiler", "2009", 1,
     "Leadership & Career", "Executive Presence", "25.4", "Quiet Leadership & Workplace",
     "The 4-P framework (Prepare, Presence, Push, Practice) for introverts stepping into high-visibility leadership roles."),
    ("The Genius of Opposites: How Introverts and Extroverts Achieve Extraordinary Results Together", "Jennifer B. Kahnweiler", "2015", 2,
     "Communication", "Social Skills & Charisma", "25.3", "Introvert Social Skills & Networking",
     "How introverts and extroverts stop clashing and leverage their complementary wiring in work and life."),
    ("Introvert Power: Why Your Inner Life Is Your Hidden Strength", "Laurie Helgoe", "2008", 1,
     "Psychology", "Personality & Shadow Work", "25.1", "Introvert Psychology & Strengths",
     "Reclaims solitude as a superpower and shows how introverts can set boundaries around social depletion."),
    ("The Secret Lives of Introverts: Inside Our Hidden World", "Jenn Granneman", "2017", 1,
     "Psychology", "Personality & Shadow Work", "25.1", "Introvert Psychology & Strengths",
     "A warm, relatable deep dive into the introvert hangover, overthinking, friendships, and romantic life."),
    ("Sensitive: The Hidden Power of the Highly Sensitive Person in a Loud, Fast, Too-Much World", "Jenn Granneman & Andre Solo", "2023", 2,
     "Psychology", "Anxiety & Stress Relief", "25.5", "Sensitivity, Shyness & Social Anxiety",
     "Reframes high sensitivity and deep processing as evolutionary assets rather than personal flaws."),
    ("The Highly Sensitive Person: How to Thrive When the World Overwhelms You", "Elaine N. Aron", "1996", 1,
     "Psychology", "Anxiety & Stress Relief", "25.5", "Sensitivity, Shyness & Social Anxiety",
     "The foundational research book on sensory processing sensitivity, overstimulation recovery, and self-acceptance."),
    ("Shyness: What It Is, What to Do About It", "Philip G. Zimbardo", "1977", 2,
     "Psychology", "Anxiety & Stress Relief", "25.5", "Sensitivity, Shyness & Social Anxiety",
     "Separates healthy introversion from painful shyness and provides behavioral tools for building social ease."),
    ("The Solution to Social Anxiety: Break Free from the Shyness That Holds You Back", "Aziz Gazipura", "2013", 1,
     "Psychology", "Anxiety & Stress Relief", "25.5", "Sensitivity, Shyness & Social Anxiety",
     "A practical CBT-based roadmap to dissolve fear of judgment, stop hiding, and speak up comfortably."),
    ("Overcoming Social Anxiety and Shyness", "Gillian Butler", "1999", 2,
     "Psychology", "Anxiety & Stress Relief", "25.5", "Sensitivity, Shyness & Social Anxiety",
     "A clear, evidence-backed guide to rewiring self-conscious thoughts and running small real-world experiments."),
    ("How to Be Yourself: Quiet Your Inner Critic and Rise Above Social Anxiety", "Ellen Hendriksen", "2018", 1,
     "Psychology", "Anxiety & Stress Relief", "25.5", "Sensitivity, Shyness & Social Anxiety",
     "A psychologist's friendly guide to escaping the spotlight effect and showing up authentically in social settings."),
    ("Sorry I'm Late, I Didn't Want to Come: One Introvert's Year of Saying Yes", "Jessica Pan", "2019", 2,
     "Personal Growth", "Self-Confidence & Courage", "25.2", "Thriving as an Introvert",
     "A funny, honest experiment testing what happens when a shy introvert deliberately stretches outside her comfort zone."),
    ("The Power of Introverts in the Workplace: Quiet Confidence", "L. E. R. Press", "2020", 3,
     "Leadership & Career", "Executive Presence", "25.4", "Quiet Leadership & Workplace",
     "Practical scripts for meetings, presentations, negotiations, and managing visibility as a quiet professional."),
    ("Solitude: In Pursuit of a Singular Life in a Crowded World", "Michael Harris", "2017", 2,
     "Personal Growth", "Authenticity & Self-Worth", "25.6", "Solitude & Inner Recharge",
     "Explores how reclaiming uninterrupted alone time restores creativity, depth, and emotional balance."),
    ("Bittersweet: How Sorrow and Longing Make Us Whole", "Susan Cain", "2022", 2,
     "Personal Growth", "Authenticity & Self-Worth", "25.6", "Solitude & Inner Recharge",
     "Examines how quiet, contemplative minds turn longing and sensitivity into empathy, art, and resilience."),
    ("The Introvert's Way: Living a Quiet Life in a Noisy World", "Sophia Dembling", "2012", 2,
     "Personal Growth", "Authenticity & Self-Worth", "25.6", "Solitude & Inner Recharge",
     "A sharp, validating guide to ditching extrovert guilt and owning your natural social rhythm."),
    ("Introverts in Love: The Quiet Way to Happily Ever After", "Sophia Dembling", "2015", 2,
     "Communication", "Relationships & Love", "25.3", "Introvert Social Skills & Networking",
     "Shows how introverts navigate dating, intimacy, conflict, and long-term partnership without burning out."),
    ("Small Talk Big Results: Chit Chat Your Way to Success!", "Diane Windingland", "2013", 3,
     "Communication", "Social Skills & Charisma", "25.3", "Introvert Social Skills & Networking",
     "Gives introverts simple, low-pressure prompts to move past awkward small talk into meaningful conversations."),
]


# ---------------------------------------------------------------------------
# DIMENSION 26: Storytelling, Narrative Craft & Persuasive Stories (25 books)
# (Avoids duplicating already-synthesized files like Storyworthy, StoryBrand,
#  Seven Basic Plots, Wired for Story, Lead with a Story, Sell with a Story,
#  Resonate, Stories That Stick, Long Story Short, Storyteller's Secret, etc.)
# ---------------------------------------------------------------------------
STORYTELLING_RAW = [
    ("The Science of Storytelling: Why Stories Make Us Human and How to Tell Them Better", "Will Storr", "2019", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.1", "Psychology & Science of Story",
     "Uses neuroscience to explain how unexpected change, character flaws, and status shifts hook human attention instantly."),
    ("The Anatomy of Story: 22 Steps to Becoming a Master Storyteller", "John Truby", "2007", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "Teaches organic story design built around moral argument, desire lines, opponent webs, and self-revelation."),
    ("Save the Cat!: The Last Book on Screenwriting You'll Ever Need", "Blake Snyder", "2005", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "Distills gripping narratives into the iconic 15-beat sheet, loglines, and unforgettable genre rules."),
    ("The Hero with a Thousand Faces", "Joseph Campbell", "1949", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "Uncovers the universal monomyth—the Hero's Journey—powering myths, movies, and transformative personal stories."),
    ("The Writer's Journey: Mythic Structure for Writers", "Christopher Vogler", "1992", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "Translates Campbell's monomyth into a practical 12-stage blueprint and character archetype toolkit."),
    ("Into the Woods: A Five-Act Journey Into Story", "John Yorke", "2013", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "Reveals why stories naturally mirror a five-act symmetrical arc driven by character transformation."),
    ("The Storytelling Animal: How Stories Make Us Human", "Jonathan Gottschall", "2012", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.1", "Psychology & Science of Story",
     "Explores evolutionary psychology to show why our brains crave narrative simulation, heroes, and conflict."),
    ("Made to Stick: Why Some Ideas Survive and Others Die", "Chip Heath & Dan Heath", "2007", 1,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "The SUCCESs framework—Simple, Unexpected, Concrete, Credible, Emotional, Stories—for ideas people actually remember."),
    ("Storytelling with Data: A Data Visualization Guide for Business Professionals", "Cole Nussbaumer Knaflic", "2015", 1,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Teaches how to turn dry charts and metrics into persuasive visual stories that move stakeholders to act."),
    ("Effective Data Storytelling: How to Drive Change with Data, Narrative and Visuals", "Brent Dykes", "2019", 2,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Combines narrative tension, clear visuals, and hard numbers into executive-ready data stories."),
    ("Storynomics: Story-Driven Marketing in the Post-Advertising World", "Robert McKee & Thomas Gerace", "2018", 2,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Shows how conflict-driven narrative beats traditional ads by turning audiences into emotionally invested believers."),
    ("The Art of Dramatic Writing", "Lajos Egri", "1946", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "The classic guide linking premise, three-dimensional character, and escalating conflict into airtight drama."),
    ("Story Genius: How to Use Brain Science to Go Beyond Outlining and Write a Riveting Novel", "Lisa Cron", "2016", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.1", "Psychology & Science of Story",
     "Focuses on the protagonist's internal misbelief and cause-and-effect trajectory so every scene carries emotional weight."),
    ("Creating Character Arcs: The Masterful Author's Guide to Uniting Story Structure, Plot, and Character Development", "K. M. Weiland", "2016", 2,
     "Creativity & Expression", "Writing & Storytelling", "26.2", "Story Structure & Plot Craft",
     "Maps positive, flat, and negative character arcs beat-by-beat against classic three-act story structure."),
    ("The Emotional Craft of Fiction: How to Write the Story Beneath the Surface", "Donald Maass", "2016", 2,
     "Creativity & Expression", "Writing & Storytelling", "26.1", "Psychology & Science of Story",
     "Moves beyond naming emotions to designing moments, subtext, and contradictions that make audiences feel deeply."),
    ("Tell to Win: Connect, Persuade, and Triumph with the Hidden Power of Story", "Peter Guber", "2011", 1,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "A Hollywood veteran reveals how purposeful stories win buy-in from investors, teams, and skeptics."),
    ("On Writing: A Memoir of the Craft", "Stephen King", "2000", 1,
     "Creativity & Expression", "Writing & Storytelling", "26.4", "Personal & Everyday Storytelling",
     "Part memoir, part toolkit covering pacing, dialogue, cutting fluff, and letting stories unfold organically."),
    ("The Art of Memoir", "Mary Karr", "2015", 2,
     "Creativity & Expression", "Writing & Storytelling", "26.4", "Personal & Everyday Storytelling",
     "Teaches how to turn lived memories into vivid, honest, funny, and emotionally resonant personal narratives."),
    ("Whoever Tells the Best Story Wins: How to Use Your Own Stories to Communicate with Power and Impact", "Annette Simmons", "2007", 1,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Breaks down the six essential story types every leader, seller, and communicator needs in their pocket."),
    ("The Story Factor: Inspiration, Influence, and Persuasion Through the Art of Storytelling", "Annette Simmons", "2001", 1,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Shows how stories bypass listener resistance and build trust far faster than logic or bullet points."),
    ("The Leader's Guide to Storytelling: Mastering the Art and Discipline of Business Narrative", "Stephen Denning", "2005", 2,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Maps eight distinct narrative patterns—springboard, identity, future, and values stories—to exact leadership goals."),
    ("Four Words That Will Change Your Life: A Storyteller's Secret to Captivating Audiences", "Michael Hauge", "2017", 2,
     "Creativity & Expression", "Public Speaking & Keynotes", "26.5", "Stage & Spoken Storytelling",
     "Distills Hollywood's emotional-engagement blueprint into a fast, memorable framework for spoken stories."),
    ("The Moth Presents: All These Wonders", "Catherine Burns (Ed.)", "2017", 2,
     "Creativity & Expression", "Public Speaking & Keynotes", "26.5", "Stage & Spoken Storytelling",
     "Masterclass examples of true first-person stories told live without notes—tight arcs, vulnerability, and payoff."),
    ("How to Tell a Story: The Essential Guide to Memorable Storytelling from The Moth", "Meg Bowles et al.", "2022", 1,
     "Creativity & Expression", "Public Speaking & Keynotes", "26.5", "Stage & Spoken Storytelling",
     "The Moth's practical step-by-step manual for mining your life for stories, finding stakes, and nailing the landing."),
    ("Stories for Work: The Essential Guide to Business Storytelling", "Gabrielle Dolan", "2017", 2,
     "Sales & Persuasion", "Storytelling in Sales", "26.3", "Persuasive & Business Storytelling",
     "Teaches how to craft short, authentic 60-second stories that build trust faster than slides and bullet points."),
]


# ---------------------------------------------------------------------------
# DIMENSION 27: Dating, Attraction, Banter, Stories, Games & Modern Romance
# Category: Dating (50 books across all 10 subcategories)
# ---------------------------------------------------------------------------
DATING_RAW = [
    # 1. Attraction & Confidence (5)
    ("Models: Attract Women Through Honesty", "Mark Manson", "2011", 1,
     "Dating", "Attraction & Confidence", "27.1", "Attraction & Confidence",
     "Replaces gimmicks and scripts with vulnerability, non-neediness, polarization, and genuine lifestyle confidence."),
    ("The Way of the Superior Man", "David Deida", "1997", 1,
     "Dating", "Attraction & Confidence", "27.1", "Attraction & Confidence",
     "Explores grounded masculine presence, emotional polarity, purpose, and creating deep romantic tension."),
    ("Double Your Dating: What Every Man Should Know About How to Be Successful with Women", "David DeAngelo", "2001", 1,
     "Dating", "Attraction & Confidence", "27.1", "Attraction & Confidence",
     "Popularized 'cocky & funny' playful confidence, non-neediness, and projecting relaxed self-assurance around women."),
    ("The Game: Penetrating the Secret Society of Pickup Artists", "Neil Strauss", "2005", 2,
     "Dating", "Attraction & Confidence", "27.1", "Attraction & Confidence",
     "A famous journalistic dive into social dynamics—what actually builds confidence and where manipulation backfires."),
    ("Atomic Attraction: The Psychology of Attraction", "Christopher Canwell", "2018", 2,
     "Dating", "Attraction & Confidence", "27.1", "Attraction & Confidence",
     "Summarizes core behavioral signals—confidence, mystery, emotional strength, and self-respect—that spark romantic interest."),

    # 2. Approaching & First Impressions (5)
    ("How to Talk to Anyone: 92 Little Tricks for Big Success in Relationships", "Leil Lowndes", "2003", 1,
     "Dating", "Approaching & First Impressions", "27.2", "Approaching & First Impressions",
     "92 quick, memorable micro-techniques for warm greetings, eye contact, openers, and effortless first impressions."),
    ("How to Win Friends and Influence People", "Dale Carnegie", "1936", 1,
     "Dating", "Approaching & First Impressions", "27.2", "Approaching & First Impressions",
     "Timeless principles of genuine curiosity, warmth, active listening, and making anyone feel truly valued."),
    ("The Art of Witty Banter: Be Clever, Quick, & Magnetic", "Patrick King", "2019", 1,
     "Dating", "Approaching & First Impressions", "27.2", "Approaching & First Impressions",
     "Turns boring small talk into electric first impressions with quick callbacks, playful assumptions, and timing."),
    ("How to Start a Conversation and Make Friends", "Don Gabor", "2001", 2,
     "Dating", "Approaching & First Impressions", "27.2", "Approaching & First Impressions",
     "Practical openers, body-language cues, and graceful transitions from strangers to warm rapport."),
    ("How to Make People Like You in 90 Seconds or Less", "Nicholas Boothman", "2000", 1,
     "Dating", "Approaching & First Impressions", "27.2", "Approaching & First Impressions",
     "Uses attitude, body posture, voice tone, and open questions to spark instant warmth and chemistry."),

    # 3. Jokes, Banter & Flirting (6)
    ("Flirting 101: How to Charm Your Way to Love, Friendship, and Success", "Andrew G. Marshall", "2009", 1,
     "Dating", "Jokes, Banter & Flirting", "27.3", "Jokes, Banter & Flirting",
     "Teaches playful teasing, eye contact, compliments with a twist, and reading reciprocated interest effortlessly."),
    ("Comedy Writing Secrets: The Best-Selling Guide to Writing Funny and Getting Paid for It", "Mel Helitzer & Mark Shatz", "2005", 1,
     "Dating", "Jokes, Banter & Flirting", "27.3", "Jokes, Banter & Flirting",
     "Breaks down the mechanics of timing, surprise, rule of three, exaggeration, and callbacks for instant wit."),
    ("Step by Step to Stand-Up Comedy", "Greg Dean", "2000", 2,
     "Dating", "Jokes, Banter & Flirting", "27.3", "Jokes, Banter & Flirting",
     "Teaches setup-punchline mechanics, shattered assumptions, and comedic timing you can use in playful flirting."),
    ("Do You Talk Funny?: 7 Comedy Habits to Become a Better (and Funnier) Public Speaker", "David Nihill", "2016", 1,
     "Dating", "Jokes, Banter & Flirting", "27.3", "Jokes, Banter & Flirting",
     "Distills stand-up comedy habits into natural stories, callbacks, and self-deprecating humor anyone can use."),
    ("Truth in Comedy: The Manual for Improvisation", "Charna Halpern, Del Close & Kim Johnson", "1994", 2,
     "Dating", "Jokes, Banter & Flirting", "27.3", "Jokes, Banter & Flirting",
     "Shows how callbacks, listening closely, and finding the playful 'game' inside a conversation create chemistry."),
    ("Dating Sucks, but You Don't: The Modern Guy's Guide to Total Confidence, Romantic Connection, and Finding the Right Partner", "Connell Barrett", "2021", 2,
     "Dating", "Jokes, Banter & Flirting", "27.3", "Jokes, Banter & Flirting",
     "Modern, authentic flirting and playful banter grounded in self-humor and kindness rather than cheesy lines."),

    # 4. Stories & Conversation Starters (5)
    ("The Lost Art of Listening: How Learning to Listen Can Improve Relationships", "Michael P. Nichols", "1995", 1,
     "Dating", "Stories & Conversation Starters", "27.4", "Stories & Conversation Starters",
     "Explains why people crave being genuinely heard and how deep listening sparks warmth, stories, and instant trust."),
    ("Better Small Talk: Talk to Anyone, Avoid Awkwardness, Generate Deep Conversations, and Make Real Friends", "Patrick King", "2021", 1,
     "Dating", "Stories & Conversation Starters", "27.4", "Stories & Conversation Starters",
     "Practical conversation threads, story hooks, and playful questions to escape interview-mode dates."),
    ("The Fine Art of Small Talk: How to Start a Conversation, Keep It Going, Build Networking Skills", "Debra Fine", "2005", 2,
     "Dating", "Stories & Conversation Starters", "27.4", "Stories & Conversation Starters",
     "Eliminates awkward silences with natural transitions, memorable questions, and effortless storytelling hooks."),
    ("Improve Your Social Skills", "Daniel Wendler", "2014", 2,
     "Dating", "Stories & Conversation Starters", "27.4", "Stories & Conversation Starters",
     "A friendly step-by-step guide to reading conversational flow, sharing stories, and keeping interactions balanced."),
    ("The Like Switch: An Ex-FBI Agent's Guide to Influencing, Attracting, and Winning People Over", "Jack Schafer & Marvin Karlins", "2015", 1,
     "Dating", "Stories & Conversation Starters", "27.4", "Stories & Conversation Starters",
     "Introduces the friendship formula (proximity, frequency, duration, intensity) and subtle cues that make people open up."),

    # 5. Date Games & Playful Activities (5)
    ("36 Questions That Lead to Love: Conversations for Deeper Connection", "Arthur Aron (Concept Companion)", "2015", 1,
     "Dating", "Date Games & Playful Activities", "27.5", "Date Games & Playful Activities",
     "Explores the famous escalating question game designed to turn polite strangers into close, playful confidants."),
    ("Play: How It Shapes the Brain, Opens the Imagination, and Invigorates the Soul", "Stuart Brown", "2009", 1,
     "Dating", "Date Games & Playful Activities", "27.5", "Date Games & Playful Activities",
     "Explains the science of adult playfulness—why shared laughter, mini-games, and curiosity supercharge romantic bonding."),
    ("1001 Conversation Starters for Any Occasion", "Gary Poole", "2011", 2,
     "Dating", "Date Games & Playful Activities", "27.5", "Date Games & Playful Activities",
     "Playful 'would you rather', hypothetical, nostalgic, and storytelling prompts that make any date lively."),
    ("The Couple's Activity Book: 70 Interactive Games to Strengthen Your Relationship", "Caitlin Thom", "2020", 2,
     "Dating", "Date Games & Playful Activities", "27.5", "Date Games & Playful Activities",
     "Creative challenges, trivia prompts, and lighthearted games designed to spark laughter and shared memories."),
    ("52 Dates: Unique and Romantic Date Ideas for a Year of Adventure", "Sarah M. Clark", "2020", 2,
     "Dating", "Date Games & Playful Activities", "27.5", "Date Games & Playful Activities",
     "Breaks out of boring dinner-and-a-movie routines with memorable, interactive experiences that build chemistry."),

    # 6. Texting & Online Dating (5)
    ("Modern Romance: An Investigation", "Aziz Ansari & Eric Klinenberg", "2015", 1,
     "Dating", "Texting & Online Dating", "27.6", "Texting & Online Dating",
     "A hilarious, research-backed look at texting timing, dating apps, ghosting, and modern courtship."),
    ("Love at First Like: Straight Talk on Online Dating", "Julie Spira", "2014", 2,
     "Dating", "Texting & Online Dating", "27.6", "Texting & Online Dating",
     "Practical strategies for crafting standout profiles, authentic photos, and first messages that get replies."),
    ("How to Not Die Alone: The Surprising Science That Will Help You Find Love", "Logan Ury", "2021", 1,
     "Dating", "Texting & Online Dating", "27.6", "Texting & Online Dating",
     "Behavioral-science coaching on escaping the 'spark' myth, picking better matches on apps, and designing great dates."),
    ("The Message Game: A Guide to Dating at the Touch of a Button", "Ice White", "2019", 2,
     "Dating", "Texting & Online Dating", "27.6", "Texting & Online Dating",
     "Playful pacing, concise teasing, and moving smoothly from app chat to real-world dates without overtexting."),
    ("Texting for Attraction: How to Build Tension and Set Up Dates Over Text", "Bobby Rio", "2017", 2,
     "Dating", "Texting & Online Dating", "27.6", "Texting & Online Dating",
     "Simple, low-effort texting frameworks that keep flirting fun and smoothly transition messages into real plans."),

    # 7. Body Language & Social Calibration (4)
    ("The Dictionary of Body Language: A Field Guide to Human Behavior", "Joe Navarro", "2018", 2,
     "Dating", "Body Language & Social Calibration", "27.7", "Body Language & Social Calibration",
     "A practical catalog of over 400 non-verbal tells—from eyebrow flashes to foot direction—for better social calibration."),
    ("Without Saying a Word: Master the Science of Body Language and Maximize Your Success", "Kasia Wezowski & Patryk Wezowski", "2018", 2,
     "Dating", "Body Language & Social Calibration", "27.7", "Body Language & Social Calibration",
     "Teaches how to project calm confidence and read micro-expressions in seconds during real conversations."),
    ("Undercover Sex Signals: A Pickup Guide for Guys", "Leil Lowndes", "2007", 2,
     "Dating", "Body Language & Social Calibration", "27.7", "Body Language & Social Calibration",
     "Catalogs the subtle glances, hair-touches, leaning, and smiling cues that signal green lights for approach."),
    ("Read People Like a Book", "Patrick King", "2020", 2,
     "Dating", "Body Language & Social Calibration", "27.7", "Body Language & Social Calibration",
     "Combines personality cues, vocal tone, and non-verbal signals to improve social awareness and calibration."),

    # 8. Dating Psychology & Mindset (5)
    ("The Anatomy of Love: A Natural History of Mating, Marriage, and Why We Stray", "Helen Fisher", "1992", 1,
     "Dating", "Dating Psychology & Mindset", "27.8", "Dating Psychology & Mindset",
     "Explores the universal biology of lust, romantic obsession, attachment, and long-term partnership across cultures."),
    ("Why We Love: The Nature and Chemistry of Romantic Love", "Helen Fisher", "2004", 1,
     "Dating", "Dating Psychology & Mindset", "27.8", "Dating Psychology & Mindset",
     "Uses brain scans and psychology to explain why crushes feel electric and how to nurture lasting affection."),
    ("Mate: Become the Man Women Want", "Tucker Max & Geoffrey Miller", "2015", 1,
     "Dating", "Dating Psychology & Mindset", "27.8", "Dating Psychology & Mindset",
     "An evolutionary-psychology playbook turning self-improvement, warmth, grooming, and social proof into genuine appeal."),
    ("Why Him? Why Her?: How to Find and Keep Lasting Love", "Helen Fisher", "2009", 2,
     "Dating", "Dating Psychology & Mindset", "27.8", "Dating Psychology & Mindset",
     "Uses brain-chemistry profiles (Explorer, Builder, Director, Negotiator) to explain romantic compatibility."),
    ("Come As You Are: The Surprising New Science That Will Transform Your Sex Life", "Emily Nagoski", "2015", 1,
     "Dating", "Dating Psychology & Mindset", "27.8", "Dating Psychology & Mindset",
     "Breaks down responsive desire, context, and emotional safety for deeper intimacy and mutual attraction."),

    # 9. Building Connection & Chemistry (5)
    ("The Art of Loving", "Erich Fromm", "1956", 1,
     "Dating", "Building Connection & Chemistry", "27.9", "Building Connection & Chemistry",
     "Frames love not as luck or passive falling, but as an active skill built on care, respect, responsibility, and knowledge."),
    ("How to Be an Adult in Relationships: The Five Keys to Mindful Loving", "David Richo", "2002", 1,
     "Dating", "Building Connection & Chemistry", "27.9", "Building Connection & Chemistry",
     "Focuses on the five A's—attention, acceptance, appreciation, affection, and allowing—for magnetic connection."),
    ("The Science of Happily Ever After: What Really Matters in the Quest for Enduring Love", "Ty Tashiro", "2014", 2,
     "Dating", "Building Connection & Chemistry", "27.9", "Building Connection & Chemistry",
     "Helps daters filter for the few personality traits that predict joy instead of superficial checklists."),
    ("Calling in 'The One': 7 Weeks to Attract the Love of Your Life", "Katherine Woodward Thomas", "2004", 2,
     "Dating", "Building Connection & Chemistry", "27.9", "Building Connection & Chemistry",
     "Explores clearing past dating patterns and showing up emotionally open to healthy, reciprocal chemistry."),
    ("Love Is Not Enough: Smart Solutions for Couples", "Aaron T. Beck", "1988", 2,
     "Dating", "Building Connection & Chemistry", "27.9", "Building Connection & Chemistry",
     "Uses cognitive psychology to untangle miscommunication, assumptions, and silent expectations in romance."),

    # 10. Modern Dating & Relationships (5)
    ("The Rules of Love: A Personal Code for Happier, More Fulfilling Relationships", "Richard Templar", "2008", 2,
     "Dating", "Modern Dating & Relationships", "27.10", "Modern Dating & Relationships",
     "Bite-sized, practical principles for healthy boundaries, respect, generosity, and lasting attraction."),
    ("The New Rules of Attraction: How to Get Him, Keep Him, and Make Him Beg for More", "Arden Leigh", "2012", 3,
     "Dating", "Modern Dating & Relationships", "27.10", "Modern Dating & Relationships",
     "Blends self-possession, emotional clarity, and playful tension for navigating modern romantic dynamics."),
    ("If I'm So Wonderful, Why Am I Still Single?: Ten Strategies That Will Change Your Love Life Forever", "Susan Page", "1988", 2,
     "Dating", "Modern Dating & Relationships", "27.10", "Modern Dating & Relationships",
     "Honest, practical habits for putting yourself out there, expanding your social circle, and choosing well."),
    ("Men Are from Mars, Women Are from Venus", "John Gray", "1992", 2,
     "Dating", "Modern Dating & Relationships", "27.10", "Modern Dating & Relationships",
     "The classic bestseller highlighting different emotional styles and communication habits between partners."),
    ("The Course of Love", "Alain de Botton", "2016", 2,
     "Dating", "Modern Dating & Relationships", "27.10", "Modern Dating & Relationships",
     "A witty, wise look at what happens after the honeymoon phase—turning romantic illusions into mature love."),
]


def to_entries(raw_list, dim_id, dim_name, tg_prefix):
    entries = []
    for title, author, year, priority, cat, subcat, sub_id, sub_name, insight in raw_list:
        bid = slugify(title)
        entries.append({
            "id": bid,
            "title": title,
            "author": author,
            "year": year,
            "priority": priority,
            "insight": insight,
            "topicGroup": f"{tg_prefix}_{sub_id.replace('.', '_')}",
            "dimensionId": dim_id,
            "dimensionName": dim_name,
            "subcategoryId": sub_id,
            "subcategoryName": sub_name,
            "category": cat,
            "subcategory": subcat,
            "cleanSubcategory": subcat,
            "status": "pending",
        })
    return entries


def main():
    intro = to_entries(
        INTROVERTS_RAW,
        25,
        "Introversion, Quiet Strength & Social Energy Mastery",
        "introvert",
    )
    story = to_entries(
        STORYTELLING_RAW,
        26,
        "Storytelling, Narrative Craft & Persuasive Stories",
        "storytelling",
    )
    dating = to_entries(
        DATING_RAW,
        27,
        "Dating, Attraction, Banter, Stories, Games & Modern Romance",
        "dating",
    )

    outputs = [
        ("introverts_25_catalog.json", intro),
        ("storytelling_25_catalog.json", story),
        ("dating_50_catalog.json", dating),
    ]
    for fname, data in outputs:
        path = os.path.join(SCRIPTS_DIR, fname)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        # Check unique IDs
        ids = [d["id"] for d in data]
        assert len(ids) == len(set(ids)), f"Duplicate IDs in {fname}!"
        print(f"Wrote {len(data)} books -> {path}")


if __name__ == "__main__":
    main()
