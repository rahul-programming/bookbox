#!/usr/bin/env python3
"""
Builds scripts/pm_agile_100_catalog.json with exactly 100 unique, prioritized
books covering Project Management, Agile & Scrum, Kanban & Lean Flow,
Business Analysis & Requirements, Stakeholder Management, Risk & Estimation,
Program & Portfolio Management, Change Management, Team Topologies & DevOps,
and Governance & Value Delivery.

Books already present in src/data/bookCatalog.ts (e.g. The Goal,
Continuous Discovery Habits, Sprint) are intentionally excluded to prevent
duplicates.
"""

import json
import os
import re

WORKSPACE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(WORKSPACE_DIR, "scripts/pm_agile_100_catalog.json")


def slugify(title: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", title.lower()).strip("-")
    return s[:72].rstrip("-")


# Ordered by priority: Tier 1 (P1: Foundational Must-Reads) -> Tier 2 (P2: Core Practitioner) -> Tier 3 (P3: Advanced & Enterprise)
BOOKS = [
    # --- TIER 1: HIGHEST PRIORITY FOUNDATIONAL BOOKS (1-30) ---
    (1, "A Guide to the Project Management Body of Knowledge (PMBOK Guide)", "Project Management Institute", "2021", "Project Management & Delivery", "24.1", "The global standard for traditional, hybrid, and adaptive project delivery built on 12 principles and 8 performance domains."),
    (1, "Scrum: The Art of Doing Twice the Work in Half the Time", "Jeff Sutherland", "2014", "Agile & Scrum Mastery", "24.2", "Co-creator Jeff Sutherland explains how small cross-functional teams multiply output through short iterative sprints and waste elimination."),
    (1, "The Scrum Guide", "Ken Schwaber & Jeff Sutherland", "2020", "Agile & Scrum Mastery", "24.2", "The concise, definitive rulebook defining Scrum accountabilities, events, artifacts, and empiricism."),
    (1, "Essential Scrum: A Practical Guide to the Most Popular Agile Process", "Kenneth S. Rubin", "2012", "Agile & Scrum Mastery", "24.2", "The clearest visual manual for implementing Scrum roles, backlog refinement, sprint planning, and delivery."),
    (1, "A Guide to the Business Analysis Body of Knowledge (BABOK Guide)", "IIBA", "2015", "Business Analysis & Requirements", "24.4", "The global reference standard defining six business analysis knowledge areas, competencies, and 50+ essential techniques."),
    (1, "Kanban: Successful Evolutionary Change for Your Technology Business", "David J. Anderson", "2010", "Kanban, Lean & Flow", "24.3", "The foundational blue book on visualizing work, limiting work-in-progress, managing flow, and driving evolutionary change."),
    (1, "The Mythical Man-Month: Essays on Software Engineering", "Frederick P. Brooks Jr.", "1975", "Project Management & Delivery", "24.1", "Classic essays introducing Brooks's Law and why adding headcount to a late project increases communication overhead."),
    (1, "Peopleware: Productive Projects and Teams", "Tom DeMarco & Timothy Lister", "1987", "Team Topologies & Engineering Ops", "24.9", "Demonstrates that major project failures are almost always sociological rather than technical, centered on team culture and focus."),
    (1, "How Big Things Get Done", "Bent Flyvbjerg & Dan Gardner", "2023", "Risk, Scope & Estimation", "24.6", "Empirical analysis of 16,000 projects revealing why megaprojects overrun and how modularity and reference class forecasting fix it."),
    (1, "Team Topologies: Organizing Business and Technology Teams for Fast Flow", "Matthew Skelton & Manuel Pais", "2019", "Team Topologies & Engineering Ops", "24.9", "Defines four core team types and three interaction modes to reduce cognitive load and accelerate software delivery."),
    (1, "Accelerate: The Science of Lean Software and DevOps", "Nicole Forsgren, Jez Humble & Gene Kim", "2018", "Team Topologies & Engineering Ops", "24.9", "Data-backed research introducing the four DORA metrics linking deployment speed and stability to organizational performance."),
    (1, "Leading Change", "John P. Kotter", "1996", "Change Management & Transformation", "24.8", "The classic eight-step framework for leading large-scale organizational transformations without losing momentum."),
    (1, "User Story Mapping: Discover the Whole Story, Build the Right Product", "Jeff Patton", "2014", "Business Analysis & Requirements", "24.4", "Transforms flat product backlogs into two-dimensional visual maps centered on user journeys and outcome-driven releases."),
    (1, "Agile Estimating and Planning", "Mike Cohn", "2005", "Risk, Scope & Estimation", "24.6", "The practical playbook for relative sizing, planning poker, velocity forecasting, and realistic release planning."),
    (1, "User Stories Applied: For Agile Software Development", "Mike Cohn", "2004", "Business Analysis & Requirements", "24.4", "The foundational guide to writing INVEST user stories, acceptance criteria, and collaborative backlog refinement."),
    (1, "Software Requirements", "Karl Wiegers & Joy Beatty", "2013", "Business Analysis & Requirements", "24.4", "The authoritative handbook on eliciting, analyzing, specifying, validating, and managing software requirements."),
    (1, "Mastering the Requirements Process: Getting Requirements Right", "Suzanne Robertson & James C. Robertson", "2012", "Business Analysis & Requirements", "24.4", "Presents the Volere requirements framework for discovering real stakeholder needs before committing to solutions."),
    (1, "Escaping the Build Trap: How Effective Product Management Creates Real Value", "Melissa Perri", "2018", "Governance, Quality & Value Delivery", "24.10", "Shows product and delivery teams how to break out of feature-factory output mode and measure real customer outcomes."),
    (1, "Coaching Agile Teams", "Lyssa Adkins", "2010", "Agile & Scrum Mastery", "24.2", "The gold-standard guide on the stance, facilitation, conflict navigation, and coaching skills of high-impact Scrum Masters."),
    (1, "Scrum Mastery: From Good to Great Servant-Leadership", "Geoff Watts", "2013", "Agile & Scrum Mastery", "24.2", "A tactical blueprint for Scrum Masters shifting from meeting facilitators to respected servant-leaders."),
    (1, "The Phoenix Project: A Novel About IT, DevOps, and Helping Your Business Win", "Gene Kim, Kevin Behr & George Spafford", "2013", "Team Topologies & Engineering Ops", "24.9", "A fast-paced business novel illustrating the Three Ways of DevOps, work bottlenecks, and cross-functional collaboration."),
    (1, "Critical Chain", "Eliyahu M. Goldratt", "1997", "Risk, Scope & Estimation", "24.6", "Applies the Theory of Constraints to project schedules by replacing individual task padding with pooled project buffers."),
    (1, "Engaging Stakeholders on Projects: How to Harness People Power", "Elizabeth Harrin", "2022", "Stakeholder Management & Alignment", "24.5", "An APM-backed guide to identifying stakeholders, mapping power and interest, overcoming resistance, and sustaining engagement."),
    (1, "Influence Without Authority", "Allan R. Cohen & David L. Bradford", "1990", "Stakeholder Management & Alignment", "24.5", "Shows project leaders how to align cross-functional peers and executives without formal reporting lines using reciprocity."),
    (1, "The Trusted Advisor", "David H. Maister, Charles H. Green & Robert M. Galford", "2000", "Stakeholder Management & Alignment", "24.5", "Breaks down the Trust Equation for turning transactional stakeholder updates into high-trust strategic partnerships."),
    (1, "The Principles of Product Development Flow", "Donald G. Reinertsen", "2009", "Kanban, Lean & Flow", "24.3", "Rigorous economic framework covering cost of delay, batch sizes, queue management, and cadence in product delivery."),
    (1, "Actionable Agile Metrics for Predictability", "Daniel S. Vacanti", "2015", "Kanban, Lean & Flow", "24.3", "Replaces gut-feel estimates with Little's Law, cycle time scatterplots, aging WIP, and cumulative flow diagrams."),
    (1, "Switch: How to Change Things When Change Is Hard", "Chip Heath & Dan Heath", "2010", "Change Management & Transformation", "24.8", "Memorable Rider-Elephant-Path framework for aligning logic, emotion, and environment during organizational change."),
    (1, "Managing Transitions: Making the Most of Change", "William Bridges", "1991", "Change Management & Transformation", "24.8", "Separates external change from the internal psychological transition through endings, the neutral zone, and new beginnings."),
    (1, "The Standard for Portfolio Management", "Project Management Institute", "2017", "Program & Portfolio Management", "24.7", "Defines governance, prioritization, and strategic alignment practices for managing enterprise project portfolios."),

    # --- TIER 2: CORE PRACTITIONER PLAYBOOKS (31-70) ---
    (2, "The Standard for Program Management", "Project Management Institute", "2017", "Program & Portfolio Management", "24.7", "Guides coordinated execution of interrelated projects to capture strategic benefits unavailable individually."),
    (2, "PRINCE2: Managing Successful Projects", "AXELOS", "2023", "Project Management & Delivery", "24.1", "Structured, principle-driven methodology emphasizing business justification, stage gates, and management by exception."),
    (2, "Agile Extension to the BABOK Guide", "IIBA", "2017", "Business Analysis & Requirements", "24.4", "Adapts business analysis techniques to iterative delivery, backlog prioritization, and continuous stakeholder feedback."),
    (2, "Business Analysis", "Debra Paul, James Cadle & David Parker", "2020", "Business Analysis & Requirements", "24.4", "Comprehensive BCS textbook covering investigation, process modeling, requirements engineering, and business case building."),
    (2, "Business Analysis for Practitioners: A Practice Guide", "Project Management Institute", "2015", "Business Analysis & Requirements", "24.4", "Bridges project management and business analysis across needs assessment, elicitation, traceability, and evaluation."),
    (2, "Business Analysis Techniques: 99 Essential Tools for Success", "Debra Paul, James Cadle & Paul Turner", "2014", "Business Analysis & Requirements", "24.4", "A practical toolkit detailing when and how to run SWOT, CATWOE, root-cause, and process modeling workshops."),
    (2, "Agile and Business Analysis: Practical Guidance for IT Professionals", "Debra Paul & Lynda Girvan", "2017", "Business Analysis & Requirements", "24.4", "Shows business analysts how to thrive inside Scrum and Kanban teams without heavy upfront specification documents."),
    (2, "Writing Effective Use Cases", "Alistair Cockburn", "2000", "Business Analysis & Requirements", "24.4", "The definitive guide to capturing functional requirements clearly through goal-oriented actor-system scenarios."),
    (2, "Visual Models for Software Requirements", "Joy Beatty & Anthony Chen", "2012", "Business Analysis & Requirements", "24.4", "Teaches how to pair text specifications with data models, state diagrams, and ecosystem maps for stakeholder clarity."),
    (2, "Requirements Engineering Fundamentals", "Klaus Pohl & Chris Rupp", "2015", "Business Analysis & Requirements", "24.4", "Structured IREB-aligned reference on elicitation, documentation, validation, and management of requirements."),
    (2, "Discovering Requirements: How to Spot Project Risks and Identify Stakeholders", "Ian Alexander & Liz Beal", "2009", "Business Analysis & Requirements", "24.4", "Focuses on early-stage discovery, stakeholder analysis, constraint surfacing, and scenario walkthroughs."),
    (2, "Agile Retrospectives: Making Good Teams Great", "Esther Derby & Diana Larsen", "2006", "Agile & Scrum Mastery", "24.2", "Introduces the five-phase retrospective structure that converts sprint reflections into real team improvements."),
    (2, "The Great ScrumMaster: #ScrumMasterWay", "Zuzana Sochova", "2016", "Agile & Scrum Mastery", "24.2", "Maps how Scrum Masters evolve from single-team facilitators to product-group and enterprise-level change agents."),
    (2, "Scrum: A Pocket Guide", "Gunther Verheyen", "2013", "Agile & Scrum Mastery", "24.2", "A sharp, compact companion articulating Scrum's philosophy, empiricism, and pragmatic application."),
    (2, "The Professional Product Owner: Leveraging Scrum as a Competitive Advantage", "Don McGreal & Ralph Jocham", "2018", "Agile & Scrum Mastery", "24.2", "Focuses on value maximization, evidence-based management, and stakeholder alignment for Scrum Product Owners."),
    (2, "Strategize: Product Strategy and Product Roadmap Practices", "Roman Pichler", "2016", "Governance, Quality & Value Delivery", "24.10", "Connects long-term vision to outcome-based product roadmaps and sprint-level backlog execution."),
    (2, "Impact Mapping: Making a Big Impact with Software Products and Projects", "Gojko Adzic", "2012", "Governance, Quality & Value Delivery", "24.10", "Lightweight strategic planning method tying business goals to actor behaviors and deliverable features."),
    (2, "Agile Project Management with Kanban", "Eric Brechner", "2015", "Kanban, Lean & Flow", "24.3", "Step-by-step field manual from Microsoft Xbox engineering for deploying Kanban boards, WIP limits, and flow metrics."),
    (2, "Kanban from the Inside", "Mike Burrows", "2014", "Kanban, Lean & Flow", "24.3", "Unpacks the nine Kanban values to help leaders introduce flow systems with minimal cultural resistance."),
    (2, "Kanban and Scrum: Making the Most of Both", "Henrik Kniberg & Mattias Skarin", "2010", "Kanban, Lean & Flow", "24.3", "Side-by-side practical comparison showing when to use Scrum, Kanban, or hybrid Scrumban boards."),
    (2, "Personal Kanban: Mapping Work / Navigating Life", "Jim Benson & Tonianne DeMaria Barry", "2011", "Kanban, Lean & Flow", "24.3", "Applies visualize-work and limit-WIP rules to individual workloads to stop multitasking and burnout."),
    (2, "Lean Software Development: An Agile Toolkit", "Mary Poppendieck & Tom Poppendieck", "2003", "Kanban, Lean & Flow", "24.3", "Translates Toyota Production System principles into seven agile practices for eliminating software waste."),
    (2, "Learning Agile: Understanding Scrum, XP, Lean, and Kanban", "Andrew Stellman & Jennifer Greene", "2014", "Agile & Scrum Mastery", "24.2", "Clear horizontal guide comparing how Scrum, Extreme Programming, Lean, and Kanban reinforce one another."),
    (2, "Management 3.0: Leading Agile Developers, Developing Agile Leaders", "Jurgen Appelo", "2010", "Agile & Scrum Mastery", "24.2", "Treats organizations as complex adaptive systems and provides practical delegation and motivation tools."),
    (2, "Doing Agile Right: Transformation Without Chaos", "Darrell K. Rigby, Sarah Elk & Steve Berez", "2020", "Change Management & Transformation", "24.8", "Shows executives how to balance agile innovation teams with reliable day-to-day operational bureaucracy."),
    (2, "The Influence Agenda: Aligning Stakeholders in Times of Change", "Mike Clayton", "2014", "Stakeholder Management & Alignment", "24.5", "A repeatable process for mapping stakeholder power, diagnosing resistance, and building coalition buy-in."),
    (2, "Practical People Engagement: Leading Change Through Relationships", "Patrick Mayfield", "2014", "Stakeholder Management & Alignment", "24.5", "Replaces mechanical stakeholder spreadsheets with a five-step relationship-first engagement pathway."),
    (2, "Business Analysis and Leadership: Influencing Change", "Penny Pullan & James Archer", "2013", "Stakeholder Management & Alignment", "24.5", "Equips analysts and project managers with facilitation, negotiation, and non-authority leadership skills."),
    (2, "Identifying and Managing Project Risk", "Tom Kendrick", "2015", "Risk, Scope & Estimation", "24.6", "Introduces the PERIL database framework with actionable checklists to surface scope, schedule, and resource risks early."),
    (2, "Waltzing with Bears: Managing Risk on Software Projects", "Tom DeMarco & Timothy Lister", "2003", "Risk, Scope & Estimation", "24.6", "Reframes risk as an essential indicator of value and shows how to quantify, monitor, and buffer uncertainty."),
    (2, "Software Estimation: Demystifying the Black Art", "Steve McConnell", "2006", "Risk, Scope & Estimation", "24.6", "Separates estimates from commitments and targets while offering data-driven techniques for reliable forecasting."),
    (2, "ProjectThink: Why Good Managers Make Poor Project Choices", "Lev Virine & Michael Trumper", "2013", "Risk, Scope & Estimation", "24.6", "Exposes optimism bias, sunk-cost traps, and groupthink in project risk and budget decisions."),
    (2, "The Fast Forward MBA in Project Management", "Eric Verzuh", "2021", "Project Management & Delivery", "24.1", "Accessible end-to-end curriculum spanning chartering, WBS, scheduling, budgeting, risk, and stakeholder control."),
    (2, "Alpha Project Managers: What the Top 2% Know", "Andy Crowe", "2016", "Project Management & Delivery", "24.1", "Research-based profile of the communication, risk, and alignment habits separating elite project managers from average ones."),
    (2, "Project Management Absolute Beginner's Guide", "Greg Horine", "2022", "Project Management & Delivery", "24.1", "Clear, practical primer on initiating, planning, executing, monitoring, and closing projects effectively."),
    (2, "The Deadline: A Novel About Project Management", "Tom DeMarco", "1997", "Project Management & Delivery", "24.1", "A classic management fable illustrating team staffing, impossible schedules, and conflict resolution under pressure."),
    (2, "The DevOps Handbook", "Gene Kim, Jez Humble, Patrick Debois & John Willis", "2016", "Team Topologies & Engineering Ops", "24.9", "Tactical guide for unifying product, development, QA, security, and operations into a fast, reliable flow."),
    (2, "Continuous Delivery", "Jez Humble & David Farley", "2010", "Team Topologies & Engineering Ops", "24.9", "The foundational blueprint for automated build, test, and deployment pipelines that eliminate release-day risk."),
    (2, "Dynamic Reteaming: The Art and Wisdom of Changing Teams", "Heidi Helfand", "2020", "Team Topologies & Engineering Ops", "24.9", "Catalogs five patterns for splitting, growing, and evolving agile teams without destroying delivery momentum."),
    (2, "The Unicorn Project", "Gene Kim", "2019", "Team Topologies & Engineering Ops", "24.9", "Companion novel to The Phoenix Project highlighting the Five Ideals of developer flow, locality, and psychological safety."),

    # --- TIER 3: ADVANCED, ENTERPRISE & SPECIALIZED MASTERY (71-100) ---
    (3, "Project Management: A Systems Approach to Planning, Scheduling, and Controlling", "Harold Kerzner", "2022", "Project Management & Delivery", "24.1", "Encyclopedic enterprise reference on systems thinking, earned value, governance, and maturity models."),
    (3, "Strategic Project Management Made Simple", "Terry Schmidt", "2009", "Project Management & Delivery", "24.1", "Connects executive strategy to project execution using the Logical Framework Approach and clear success metrics."),
    (3, "Bare Knuckled Project Management", "Tony Gruebl, Jeff Welch & Michael Dobson", "2010", "Project Management & Delivery", "24.1", "No-nonsense survival manual for rescuing troubled projects and navigating corporate politics."),
    (3, "The Art of War for Project Managers", "David Wrangler", "2006", "Project Management & Delivery", "24.1", "Adapts timeless strategic thinking to resource constraints, shifting scope, and stakeholder negotiations."),
    (3, "Scaling Lean & Agile Development", "Craig Larman & Bas Vodde", "2008", "Agile & Scrum Mastery", "24.2", "Systems-thinking tools and organizational design patterns for Large-Scale Scrum (LeSS) across dozens of teams."),
    (3, "Getting Value out of Agile Retrospectives", "Luis Goncalves & Ben Linders", "2014", "Agile & Scrum Mastery", "24.2", "Compact library of facilitation exercises to keep recurring team retrospectives sharp and actionable."),
    (3, "Lean UX: Designing Great Products with Agile Teams", "Jeff Gothelf & Josh Seiden", "2013", "Governance, Quality & Value Delivery", "24.10", "Embeds lightweight hypothesis testing and UX discovery directly into Scrum and continuous delivery loops."),
    (3, "Badass: Making Users Awesome", "Kathy Sierra", "2015", "Governance, Quality & Value Delivery", "24.10", "Shifts product and delivery focus from shipping features to creating capabilities that delight end users."),
    (3, "Essential Kanban Condensed", "David J. Anderson & Andy Carmichael", "2016", "Kanban, Lean & Flow", "24.3", "Distilled pocket reference covering Kanban principles, core practices, cadences, and flow metrics."),
    (3, "The Business Analyst's Handbook", "Howard Podeswa", "2009", "Business Analysis & Requirements", "24.4", "Desk reference packed with templates, checklists, and traceability guidelines for daily BA execution."),
    (3, "UML for the IT Business Analyst", "Howard Podeswa", "2009", "Business Analysis & Requirements", "24.4", "Translates UML class, sequence, and activity diagrams into plain business-friendly modeling tools."),
    (3, "Managing Software Requirements: A Use Case Approach", "Dean Leffingwell", "2003", "Business Analysis & Requirements", "24.4", "Scales requirements engineering from single teams to enterprise programs using structured use cases."),
    (3, "Seven Steps to Mastering Business Analysis", "Jamie Champagne", "2017", "Business Analysis & Requirements", "24.4", "Turns complex BABOK concepts into a repeatable seven-step workflow from discovery to solution evaluation."),
    (3, "How to Start a Business Analyst Career", "Laura Brandenburg", "2017", "Business Analysis & Requirements", "24.4", "Actionable roadmap for building core elicitation, modeling, and stakeholder skills to grow in business analysis."),
    (3, "The Handbook of Program Management", "James P. Lewis", "2007", "Program & Portfolio Management", "24.7", "Implementation handbook covering governance, interdependencies, executive reporting, and program ROI."),
    (3, "Strategic Portfolio Management: Enabling a Successful Enterprise", "Alka Jarvis & Paul Palmes", "2011", "Program & Portfolio Management", "24.7", "Blueprints for tying annual strategic plans directly to funded initiatives and benefit realization tracking."),
    (3, "Project Portfolio Management: A View from the Management Trenches", "August Jackson", "2005", "Program & Portfolio Management", "24.7", "Real-world perspective on portfolio prioritization, capacity constraints, and executive trade-off politics."),
    (3, "Agile Portfolio Management: Best Practices for Transforming the Enterprise", "Jochen Krebs", "2008", "Program & Portfolio Management", "24.7", "Adapts budgeting, intake, and investment governance from annual waterfall plans to agile portfolios."),
    (3, "Managing Benefits: Optimizing the Return from Investments", "Steve Jenner & APM", "2014", "Program & Portfolio Management", "24.7", "Shifts PMO reporting from on-time/on-budget delivery to verifying measurable business value realized."),
    (3, "Making Strategy Work: Leading Effective Execution and Change", "Lawrence G. Hrebiniak", "2005", "Program & Portfolio Management", "24.7", "Addresses the execution gap between bold portfolio strategy and day-to-day operational accountability."),
    (3, "The Heart of Change", "John P. Kotter & Dan S. Cohen", "2002", "Change Management & Transformation", "24.8", "Real-life case studies proving that organizations transform through see-feel-change rather than spreadsheets alone."),
    (3, "Beyond the Wall of Resistance", "Rick Maurer", "2010", "Change Management & Transformation", "24.8", "Diagnoses three levels of stakeholder resistance—rational, emotional, and relational—and how to resolve each."),
    (3, "Change Anything: The New Science of Personal Success", "Kerry Patterson et al.", "2011", "Change Management & Transformation", "24.8", "Maps six sources of influence to align vital behaviors, incentives, and environments behind major change."),
    (3, "ADKAR: A Model for Change in Business, Government, and Our Community", "Jeffrey M. Hiatt", "2006", "Change Management & Transformation", "24.8", "Prosci's practical five-milestone model—Awareness, Desire, Knowledge, Ability, Reinforcement—for driving adoption."),
    (3, "Megaprojects and Risk: An Anatomy of Ambition", "Bent Flyvbjerg, Nils Bruzelius & Werner Rothengatter", "2003", "Risk, Scope & Estimation", "24.6", "Foundational study of strategic misrepresentation, optimism bias, and governance failures in major infrastructure."),
    (3, "Practice Standard for Scheduling", "Project Management Institute", "2019", "Risk, Scope & Estimation", "24.6", "Formal industry standard covering critical path networks, schedule baselines, float, and compression methods."),
    (3, "GAO Schedule Assessment Guide", "U.S. Government Accountability Office", "2015", "Risk, Scope & Estimation", "24.6", "Ten best practices for auditing deterministic schedules and running probabilistic schedule risk analysis."),
    (3, "GAO Cost Estimating and Assessment Guide", "U.S. Government Accountability Office", "2020", "Risk, Scope & Estimation", "24.6", "Twelve-step methodology for defensible program cost estimates, uncertainty ranges, and variance tracking."),
    (3, "The Oxford Handbook of Project Management", "Peter W. G. Morris, Jonas Soderlund & Jeffrey K. Pinto", "2011", "Governance, Quality & Value Delivery", "24.10", "Comprehensive survey of project governance, institutional complexity, and value creation across industries."),
    (3, "A Project Guide to UX Design", "Russ Unger & Carolyn Chandler", "2012", "Governance, Quality & Value Delivery", "24.10", "Practical guide integrating user research, wireframing, and design reviews directly into project delivery lifecycles."),
]


def main():
    seen = set()
    catalog = []
    for priority, title, author, year, subcategory, sub_id, insight in BOOKS:
        book_id = slugify(title)
        if book_id in seen:
            raise ValueError(f"Duplicate slug detected: {book_id} ({title})")
        seen.add(book_id)
        catalog.append({
            "id": book_id,
            "title": title,
            "author": author,
            "year": year,
            "priority": priority,
            "insight": insight,
            "topicGroup": f"pm_agile_{sub_id.replace('.', '_')}",
            "dimensionId": 24,
            "dimensionName": "Project Management, Agile, Business Analysis & Delivery",
            "subcategoryId": sub_id,
            "subcategoryName": subcategory,
            "category": "Project Management & Agile",
            "subcategory": subcategory,
            "cleanSubcategory": subcategory,
            "status": "pending",
        })

    assert len(catalog) == 100, f"Expected 100 books, got {len(catalog)}"
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
    print(f"Wrote {len(catalog)} unique prioritized books to {OUT_PATH}")


if __name__ == "__main__":
    main()
