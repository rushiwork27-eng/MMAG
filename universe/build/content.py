"""All words on the MMAG "Universe in Motion" site.

Source of every string: build-pack/02-copy-deck.md and reference/MMAG-CONTEXT.md.
Rules:
  * Do not invent numbers, quotes, client names or results here.
  * Anything MMAG still has to supply is written as TBD("...") so it renders as a visible placeholder.
  * Case studies stay anonymous (industry + country only). Never put a named client's image on a case page.
"""


def TBD(what):
    """A visible placeholder for copy MMAG still has to supply."""
    return {"tbd": what}


SITE = "https://mmag.in"
EMAIL = "rushi@mmag.in"
PHONE = "+91-8308852044"
PHONE_HREF = "+918308852044"
ADDRESS = "Kothrud, Pune, Maharashtra, India"
MAPS_URL = "https://maps.app.goo.gl/wxVkVbBEvJV89RsL7"
SOCIALS = [
    ("Instagram", "https://www.instagram.com/mmag_india/"),
    ("LinkedIn", "https://www.linkedin.com/company/mmagindia"),
    ("YouTube", "https://www.youtube.com/@mmag2717"),
    ("Facebook", "https://www.facebook.com/mmag.india/"),
]
TAGLINE = "Where Brands Gain Momentum."

# The chapters, in menu order. key -> (menu label, url)
CHAPTERS = [
    ("strategy", "Gravity", "/strategy/"),
    ("design", "Design", "/design/"),
    ("technology", "Technology", "/technology/"),
    ("story", "Story", "/story/"),
    ("performance", "Performance", "/performance/"),
    ("work", "Work", "/case-studies/"),
    ("retainers", "Momentum", "/retainers/"),
    ("about", "About", "/about-us/"),
    ("contact", "Contact", "/contact-us/"),
]

HOME_META = {
    "title": "MMAG: Creative agency in Pune, where brands gain momentum",
    "description": "A Pune-born creative agency bringing strategy, design, technology, story and performance into one orbit around your brand. India and USA.",
}

# ------------------------------------------------------------------ home film
HOME = {
    "label": "Creative agency · Pune · India & USA",
    "h1": "Most brands already have every piece.",
    "scroll": "Scroll",
    "map_line": "So we start by mapping yours.",
    "map_tag": ("Discover", "we understand your vision, market & audience."),
    # illustrative examples, not client facts
    "shards": ["a logo from years ago", "a website nobody updates", "ads run by someone else"],
    "gravity_line": "Strategy isn't one of the planets. It's why they orbit.",
    "gravity_tag": ("Define", "we shape your brand and strategy."),
    "align_line": "Great design is invisible. Only the results show.",
    # result labels that ride the orbits as the figure turns gold (one per orbit, outer to inner)
    "align_results": ["300% more admissions", "22% ROAS", "131% more sales", "547% more first-time users"],
    "momentum_line": "A brand in motion stays in motion.",
    "momentum_link": "How the momentum works",
    "proof_h2": "Brands we keep in motion.",
    "team_h2": "The gravity has names.",
    "team_sub": "A tight-knit team of strategists, designers, developers and storytellers.",
    "team_link": "Meet the team",
}

# The four orbits on the home page (S4 to S7). Case cards are anonymised.
HOME_ORBITS = [
    {
        "key": "design", "name": "Design", "side": "left",
        "services": ["Brand identity", "UX", "Web design", "Wireframes", "Motion"],
        "line": "Every pixel serves a reason: clarity, trust, or conversion.",
        "cases": [
            {"who": "Children's enrichment brand, USA", "slug": "education-childrens-enrichment",
             "text": "A cluttered site became a clear design system, with two colour themes for two locations.",
             "num": "24%", "count": 24, "suffix": "%", "after": "more website orders*",
             "note": "*vs the six months before the redesign"},
        ],
        "work": {"img": "work/cloudsufi-website.webp", "client": "CloudSufi", "what": "Website design"},
        "link": "Explore the Design orbit",
    },
    {
        "key": "technology", "name": "Technology", "side": "right",
        "services": ["Front-end", "Back-end", "CMS", "Automation"],
        "line": "Built to go live when it matters.",
        "cases": [
            {"who": "Florist, Australia", "slug": "retail-florist",
             "text": "From offline to a live online store, built and launched in", "num": "20 days", "count": 20,
             "suffix": " days", "after": ", in time for the gifting season.", "days": True},
            {"who": "Luxury real estate, India", "slug": "real-estate-luxury",
             "text": "WhatsApp nurturing replaced a sales team that didn't exist.",
             "num": "50+", "count": 50, "suffix": "+", "after": "site visits booked."},
        ],
        "work": {"img": "work/yash-group-website.webp", "client": "Yash Group of Industries", "what": "Website build"},
        "link": "Explore the Technology orbit",
    },
    {
        "key": "story", "name": "Story", "side": "left",
        "services": ["Content strategy", "Social media", "Copy", "Storytelling"],
        "line": "Even the most technical brand has a story worth telling.",
        "cases": [
            {"who": "D2C snack brand, India", "slug": "fmcg-d2c-food",
             "text": "Chips are seen as junk food. We told the story of why these aren't.",
             "pre": "Conversion", "num": "0.77% → 3.35%", "from": 0.77, "count": 3.35, "decimals": 2, "suffix": "%"},
            {"who": "Engineering manufacturer, India", "slug": "b2b-engineering-manufacturing",
             "text": "Deep expertise, made jargon-free on LinkedIn.",
             "num": "9K", "count": 9, "suffix": "K", "after": "organic followers"},
        ],
        # real social work, each with its client named so it is never read as an anonymised case
        "posts": [
            ("reels/tkg-reel-1.webp", "Trade Kings Group"), ("reels/bhfl-reel-2.webp", "Bajaj Housing Finance"),
            ("reels/tkg-reel-3.webp", "Trade Kings Group"), ("reels/bhfl-reel-1.webp", "Bajaj Housing Finance"),
            ("reels/tkg-reel-2.webp", "Trade Kings Group"), ("reels/bhfl-reel-3.webp", "Bajaj Housing Finance"),
        ],
        "link": "Explore the Story orbit",
    },
    {
        "key": "performance", "name": "Performance", "side": "right",
        "services": ["SEO", "Conversion rate optimisation", "Paid & social campaigns"],
        "line": "Closest to the centre, because it gets tuned the most.",
        "tag": ("Drive", "we launch, measure and optimise for ROI."),
        "cases": [
            {"who": "B2B wholesale, USA", "slug": "e-commerce-fair-trade-goods-b2b",
             "stats": [("547%", 547, "%", "more first-time users"), ("36", 36, "", "keywords in the top 3")]},
            {"who": "Florist, Australia", "slug": "retail-florist",
             "stats": [("22%", 22, "%", "return on ad spend in the launch season")]},
        ],
        "work": {"img": "work/eureka-forbes-creatives.webp", "client": "Eureka Forbes", "what": "Ad creatives"},
        "link": "Explore the Performance orbit",
    },
]

LOGOS = [  # usage rights to be confirmed by MMAG before launch
    ("CloudSufi", "clients/cloudsufi.webp"), ("Eureka Forbes", "clients/eureka-forbes.webp"),
    ("Knorr-Bremse", None), ("Bajaj Housing Finance", "clients/bajaj-housing-finance.webp"),
    ("Trade Kings Group", "clients/trade-kings.webp"), ("Kansai Nerolac", "clients/kansai-nerolac.webp"),
    ("upGrad", "clients/upgrad.webp"), ("Matr Boomie", "clients/matr-boomie.webp"),
    ("Yes Securities", "clients/yes-securities.webp"),
]

TESTIMONIALS = [  # verbatim excerpts; original spelling kept
    {"quote": "MMag has handled all my digital aspects of business such as Website, Social Media, SEO, Branding and Marketing etc in sufficient and professional way that I don't have to worry about those aspects anymore and I focus where I need the most.",
     "name": "Ajinkya Harshey", "role": "Chief Mentor, ARH Design Academy", "logo": "clients/arh-design-academy.webp"},
    {"quote": "We have been working with the MMAG for the past years and have been extremely satisfied with results… they have provided valuable insights and recommendations to help us continually improve our marketing efforts.",
     "name": "Rahil Sanghavi", "role": "CFO, Syvylyze Analytics", "logo": "clients/syvylyze-analytics.webp"},
    {"quote": "Our Organic traffic has doubled in 6 months and our relevant key words on 1st page has quadrupled… We look forward to continuing our work with them.",
     "name": "Manish Gupta", "role": "Founder, Matr Boomie (USA)", "logo": "clients/matr-boomie.webp"},
]

TEAM = [
    ("Rushikesh Kate", "Founder & CEO", "team/rushikesh-kate.webp"),
    ("Vipul Jadhav", "Vice President", "team/vipul-jadhav.webp"),
    ("Madhukar Khare", "Creative Director", "team/madhukar-khare.webp"),
    ("Saud Pardesi", "Sr. Web Developer", "team/saud-pardesi.webp"),
]
TEAM_TBD = TBD("others to show")

CTA = {
    "h2": "What's at the centre of yours?",
    "brief": "Tell us about your brand in a few lines.",
    "fields": ["Name", "Work email", "Website (optional)"],
    "retainer": "Set it in motion",
    "project": "Start with one sphere",
    "reply": ("We reply within ", TBD("X"), " working hours."),
    "success_h": "It's in orbit.",
    "success": ("We'll read your brief and reply within ", TBD("X"), " working hours."),
    "error": "That didn't send. Please try again, or email rushi@mmag.in.",
}

# ------------------------------------------------------------------ Gravity (Strategy)
STRATEGY = {
    "title": "Gravity",
    "h1": "Strategy isn't one of the planets. It's why they orbit.",
    "intro": "We don't start with Figma. We start with your business goals.",
    "discover_h2": "How we discover",
    "discover": "Every project begins with a discovery session: your vision, your market, your audience, and how your category is seen.",
    "found_h2": "The one thing we found",
    "define_h2": "Define",
    "define": "Then we shape your brand and strategy into one direction everything can orbit.",
    "services": ["Digital strategy", "Brand positioning", "Content strategy", "Discoverability"],
}

# insight per case (the "one thing we found"), from the case studies
INSIGHTS = {
    "education": ("Every rival said the same thing.", "Built a category-defining brand", "300%", "more admissions"),
    "fmcg-d2c-food": ("Chips are seen as junk food.", "Education-led content", "131%", "more sales"),
    "e-commerce-fair-trade-goods-b2b": ("Wholesale buyers were landing on the retail site.", "B2B SEO", "547%", "more first-time users"),
    "real-estate-luxury": ("There was no sales team.", "Automated WhatsApp nurturing", "50+", "site visits booked"),
    "retail-florist": ("First-time online sellers need instant trust.", "Store designed, built and launched", "20 days", "to go live"),
}
INSIGHT_ORDER = ["education", "fmcg-d2c-food", "e-commerce-fair-trade-goods-b2b", "real-estate-luxury", "retail-florist"]

# ------------------------------------------------------------------ the four orbit chapters
ORBIT_PAGES = {
    "design": {
        "h1": "Every pixel serves a reason.",
        "intro": "Clarity, trust, or conversion. If it doesn't do one of those, it doesn't stay.",
        "services": ["Brand identity", "UX", "Web design", "Wireframes", "Motion design"],
        "rhythm": "Quarterly creative refresh; campaigns as needed",
        "cases": ["education-childrens-enrichment", "education"],
        "work": [("work/cloudsufi-website.webp", "CloudSufi", "Website"), ("work/yash-group-website.webp", "Yash Group of Industries", "Website"),
                 ("work/equinext-website.webp", "EquiNext", "Website"), ("work/trevex-mobile.webp", "TREVEX", "UI/UX"),
                 ("work/print-billboard.webp", None, "Print"), ("work/nealife-website.webp", "Nea Life", "Website")],
    },
    "technology": {
        "h1": "Built to go live when it matters.",
        "intro": "Sites and systems that launch on time and keep working after.",
        "services": ["Front-end", "Back-end", "CMS", "Automation", "Open-source"],
        "rhythm": "Ongoing upkeep; quarterly improvements",
        "cases": ["retail-florist", "real-estate-luxury"],
        "work": [("work/suitefy-website.webp", "Suitefy", "Website"), ("work/suiteearth-website.webp", "Suite Earth", "Website"),
                 ("work/yash-group-website.webp", "Yash Group of Industries", "Website"), ("work/eureka-forbes-landing.webp", "Eureka Forbes", "Landing page")],
    },
    "story": {
        "h1": "Every brand has a story worth telling.",
        "intro": "Content that explains, persuades and builds a following.",
        "services": ["Content strategy", "Social media", "Copy", "Storytelling"],
        "rhythm": "Monthly content and social calendar",
        "cases": ["fmcg-d2c-food", "b2b-engineering-manufacturing"],
        "work": [("work/trade-kings-posts.webp", "Trade Kings Group", "Social media"), ("work/bajaj-housing-finance-posts.webp", "Bajaj Housing Finance", "Social media"),
                 ("work/trade-kings-campaign.webp", "Trade Kings Group", "Campaign"), ("work/cloudsufi-social.webp", "CloudSufi", "Social media")],
    },
    "performance": {
        "h1": "Closest to the centre.",
        "intro": "The fastest orbit, tuned every week: search, conversion and campaigns.",
        "services": ["SEO", "CRO", "Paid & social campaigns"],
        "rhythm": "Weekly optimisation; monthly report",
        "cases": ["e-commerce-fair-trade-goods-b2b", "retail-florist"],
        "work": [("work/eureka-forbes-creatives.webp", "Eureka Forbes", "Ad creatives"), ("work/trade-kings-creatives.webp", "Trade Kings Group", "Ad creatives")],
        "quote": 2,  # Matr Boomie testimonial
    },
}
ORBIT_NEXT = {"design": "technology", "technology": "story", "story": "performance", "performance": "work"}

# ------------------------------------------------------------------ Work + cases
WORK = {
    "title": "Work",
    "h1": "Systems we've set in motion.",
    "intro": "Every brand below had its own universe. The lit spheres show which disciplines we brought into orbit.",
    "filters_sphere": ["All", "Design", "Technology", "Story", "Performance"],
    "filters_industry": ["Retail", "FMCG", "Education", "Real estate", "Manufacturing", "E-commerce"],
}

# Case studies: wording verbatim from MMAG-CONTEXT.md §6 (live case pages).
# "spheres": which disciplines were lit (copy deck). "made": approach steps grouped by sphere.
CASES = [
    {
        "slug": "retail-florist", "title": "A Seasonal E-commerce Launch in Just 20 Days",
        "industry": "Retail — Florist", "filter": "Retail", "where": "Australia", "services": "Web, Social & Paid Ads",
        "summary": "How an offline florist went from no online presence to a live, revenue-generating store in time for the year’s biggest gifting season.",
        "spheres": ["design", "technology", "story", "performance"],
        "stats": [("5,859+", 5859, "+", "website users in 2 months"), ("55,012+", 55012, "+", "Instagram impressions"), ("22%", 22, "%", "return on ad spend")],
        "challenge": [
            "After five years running an offline dry & fresh flower business, the client wanted to move online and capture the year’s highest-demand window — New Year and Valentine’s Day.",
            "The entire store had to be designed, built and launched within a tight 20-day timeline to hit the season.",
            "As a first-time online seller, the brand needed to establish immediate trust and credibility with online shoppers.",
        ],
        "made": [
            ("strategy", "Opened with a discovery session to understand the seasonal buyer, the product range and the brand’s story."),
            ("technology", "Designed and developed an e-commerce store optimised for a fast launch and seasonal conversion."),
            ("story", "Built a social media presence to drive awareness and signal credibility ahead of the peak."),
            ("performance", "Ran a targeted paid advertising campaign timed precisely to New Year and Valentine’s demand."),
        ],
        "results": [
            "Attracted 5,859+ users to the brand-new website within the first two months.",
            "Generated 55,012+ Instagram impressions, building rapid brand awareness.",
            "Delivered a 22% return on ad spend during the launch season.",
        ],
    },
    {
        "slug": "fmcg-d2c-food", "title": "From −50% Ad ROI to 200% Growth",
        "industry": "FMCG — D2C Food", "filter": "FMCG", "where": "India", "services": "Social & Paid Ads",
        "summary": "How a new-to-market snack brand reversed stalled growth by repositioning an unfamiliar product as a healthier choice.",
        "spheres": ["story", "performance"],
        "stats": [("131%", 131, "%", "increase in sales"), ("200%", 200, "%", "increase in ROI"), ("0.77% → 3.35%", 3.35, "%", "conversion rate")],
        "challenge": [
            "The brand produced an unfamiliar product — vacuum-fried fruit and vegetable chips (raw mango, sweet potato, okra) that were new to the market.",
            "Chips are widely seen as junk food, so buyers needed to be educated on the vacuum-frying process and its health benefits.",
            "Growth had stalled: order volumes were flat, advertising ROI sat at −50%, and website conversion over the previous three months was just 0.77%.",
        ],
        "made": [
            ("strategy", "Began with a discovery session to understand the product, the buyer’s hesitations and how the category was perceived."),
            ("story", "Built an education-led content strategy to reposition the chips as a healthier snack and explain the vacuum-frying process."),
            ("performance", "Rebuilt the paid advertising strategy — audience targeting, creative and funnel — to fix the negative ROI."),
            ("story", "Managed social media to build awareness, trust and community around the brand."),
        ],
        "results": [
            "Increased sales by 131%.",
            "Improved return on advertising by 200%, reversing a −50% starting point.",
            "Lifted website conversion rate from 0.77% to 3.35% — a 162% increase.",
        ],
    },
    {
        "slug": "education", "title": "A Category-Defining Brand That Tripled Admissions",
        "industry": "Education", "filter": "Education", "where": "India", "services": "Branding & Paid Ads",
        "summary": "How a specialist coaching institute out-positioned larger, older competitors — and grew enough to open a new branch.",
        "spheres": ["design", "performance"],
        "stats": [("300%", 300, "%", "increase in admissions"), ("New branch", None, "", "opened by the client"), ("Enquiries ↑", None, "", "& social engagement up")],
        "challenge": [
            "The institute coaches creative students for entry into Architecture, Design and Fashion Design, differentiated by small batch sizes, personal attention and career-focused learning.",
            "It competed against large, long-established coaching classes operating in the same area.",
            "It had no online visibility to speak of.",
            "It had less faculty experience than its bigger competitors, making differentiation harder.",
        ],
        "made": [
            ("strategy", "Studied competitors’ digital strategies and found they nearly all relied on identical messaging."),
            ("design", "Used that gap to build a distinctive, category-defining brand and digital experience that showcased the institute’s real differentiators — small batches, personal attention and long-term career focus."),
            ("performance", "Ran targeted paid advertising to drive enquiries and admissions."),
        ],
        "results": [
            "Increased admissions by 300%.",
            "Grew enquiries and social media engagement significantly.",
            "Performed strongly enough to enable the client to open a new branch.",
        ],
    },
    {
        "slug": "education-childrens-enrichment", "title": "A Website Redesign Built for Clarity and Conversion",
        "industry": "Education — Children’s Enrichment", "filter": "Education", "where": "USA", "services": "Website Redesign (UI/UX)",
        "summary": "How a children’s art & wellness brand turned a cluttered website into a clean, high-converting experience across two locations.",
        "spheres": ["design", "technology"],
        "stats": [("24%", 24, "%", "increase in website orders*"), ("2", 2, "", "colour themes (New York & Pennsylvania)"), ("16%", 16, "%", "reduction in bounce rate*")],
        "note": "* Measured against the six months before the redesign.",
        "challenge": [
            "The brand runs a unique programme combining art, yoga, meditation and nature for children, and was expanding to a second location — but its existing site couldn’t showcase the new services.",
            "A site audit found hygiene issues affecting text readability, flow and alignment.",
            "The homepage was cluttered, making it hard for visitors to navigate and find information.",
            "Inconsistent design across sections created a disjointed experience, and a lack of visual hierarchy let non-critical elements overshadow key content.",
        ],
        "made": [
            ("design", "Established a design system with standardised typography, consistent spacing and compliant colour-contrast ratios to fix readability and consistency."),
            ("design", "Introduced a grid-based layout with deliberate white space, turning a cluttered homepage into an organised, scannable interface."),
            ("design", "Built a clear visual hierarchy through typography scaling, strategic colour and intentional positioning so critical information stood out."),
            ("technology", "Created a unified design language with standardised components and documented guidelines for a cohesive experience across every page."),
            ("design", "Used distinct colour themes to help visitors tell the New York and Pennsylvania programmes apart."),
        ],
        "results": [
            "Increased orders placed on the website (measured against the six months before the redesign).",
            "Introduced 2 distinct colour themes to differentiate the New York and Pennsylvania classes.",
            "Reduced the site’s bounce rate (measured against the six months before the redesign).",
        ],
    },
    {
        "slug": "real-estate-luxury", "title": "Generating High-Intent Leads for Luxury Real Estate",
        "industry": "Real Estate — Luxury", "filter": "Real estate", "where": "India", "services": "Performance Marketing",
        "summary": "How an ultra-luxury residential project built a digital presence from scratch — and an automated sales pipeline to match.",
        "spheres": ["technology", "performance", "story"],
        "stats": [("500+", 500, "+", "high-intent leads generated"), ("4 Lac+", 4, " Lac+", "prospects reached"), ("50+", 50, "+", "site visits booked")],
        "challenge": [
            "An ultra-luxurious 4 BHK development in a prime, upscale locale needed high-quality leads for exclusive 5,200 sq. ft. residences aimed at the elite of two major cities.",
            "The target audience was very niche and hard to reach.",
            "The project had no existing digital presence.",
            "There was no dedicated project sales team, so the sales process had to be automated.",
        ],
        "made": [
            ("technology", "Built a user-friendly landing-page website as the brand’s main touchpoint to raise awareness."),
            ("performance", "Deployed target-specific paid campaigns aimed at high-value home buyers and investors across both key cities, highlighting the project’s USPs."),
            ("story", "Created a new social media identity to build awareness and drive purchase-intent enquiries."),
            ("technology", "Automated lead nurturing over WhatsApp — sending project information and floor plans, and booking site visits — to replace a manual sales team."),
        ],
        "results": [
            "Generated a strong volume of high-intent leads for the project.",
            "Reached a large pool of qualified prospects across the two target cities.",
            "Converted interest into booked site visits through automated nurturing.",
        ],
    },
    {
        "slug": "b2b-engineering-manufacturing", "title": "Building B2B Authority on LinkedIn",
        "industry": "B2B Engineering / Manufacturing", "filter": "Manufacturing", "where": "India", "services": "Social Media (LinkedIn)",
        "summary": "How the Indian technology centre of a global engineering manufacturer grew an engaged LinkedIn audience from the ground up.",
        "spheres": ["story"],
        "stats": [("9K", 9, "K", "organic followers (2021–2022)"), ("13 Lac+", 13, " Lac+", "impressions in 10 months"), ("205%", 205, "%", "increase in engagement")],
        "challenge": [
            "The Indian technology centre of a German braking-systems manufacturer — supporting mechanical and electronic products for rail and truck systems — wanted to build its LinkedIn presence for awareness, engagement and followers.",
            "Despite being a globally famous name, the page had no strategy-driven content.",
            "Engagement on existing content was low.",
            "Follower growth was slow.",
        ],
        "made": [
            ("story", "Translated the technology centre’s deep domain knowledge and technical expertise into engaging, jargon-free social content."),
            ("story", "Implemented a content plan showcasing innovation, company culture and activities to grow awareness and engagement."),
            ("story", "Designed distinctive hiring-campaign strategies to attract top industry talent."),
        ],
        "results": [
            "Grew organic followers significantly across 2021–2022.",
            "Generated a high volume of impressions within ten months.",
            "Increased engagement on the page.",
        ],
    },
    {
        "slug": "e-commerce-fair-trade-goods-b2b", "title": "547% More First-Time Users Through B2B SEO",
        "industry": "E-commerce — Fair-Trade Goods (B2B)", "filter": "E-commerce", "where": "USA", "services": "Search Engine Optimisation",
        "summary": "How a fair-trade wholesale brand went from invisible to dominant for its B2B search terms.",
        "spheres": ["performance", "story"],
        "stats": [("547%", 547, "%", "increase in first-time users"), ("252%", 252, "%", "new keywords on page 1 of SERP"), ("36", 36, "", "keywords ranking in the top 3")],
        "challenge": [
            "A US-based supplier of sustainable, fair-trade products wanted to grow B2B sales through its wholesale platform, but the wholesale site was underperforming in a competitive market.",
            "Wholesale search queries surfaced the brand’s B2C website instead of the wholesale site.",
            "The wholesale site had no visibility on search results for B2B keywords.",
            "It attracted only brand-driven keyword traffic, in a niche space dominated by prominent players.",
        ],
        "made": [
            ("performance", "Carried out in-depth keyword research to identify high-potential B2B terms (e.g. ‘plant pots wholesale’, ‘reusable shopping bags bulk’, ‘bulk terracotta pots’), each with 1,000+ monthly searches."),
            ("story", "Optimised existing pages and developed new, SEO-friendly content tailored to those keywords."),
            ("performance", "Improved technical SEO — faster load times, mobile optimisation and better site architecture for crawlability and user experience."),
            ("story", "Executed a content-marketing strategy of blogs, product descriptions and educational resources aimed at B2B buyers."),
        ],
        "results": [
            "Increased first-time users by 547%.",
            "Grew the number of keywords ranking on the first page of search results.",
            "Earned multiple keywords ranking in the top three positions.",
        ],
    },
]
CASE_SECTIONS = {"brief": "The brief", "found": "The one thing we found", "made": "What we made", "results": "Results", "next": "What happened next", "next_case": "Next case"}

SPHERE_NAMES = {"strategy": "Gravity", "design": "Design", "technology": "Technology", "story": "Story", "performance": "Performance"}

# ------------------------------------------------------------------ Momentum (Retainers)
RETAINERS = {
    "title": "Momentum",
    "h1": "A brand in motion stays in motion.",
    "intro": "One team keeps every orbit turning, each at its own rhythm, all around your brand.",
    # ⚠ cadence to be confirmed by MMAG
    "rhythm": [
        ("performance", "Performance", "Weekly"),
        ("story", "Story", "Monthly"),
        ("design", "Design", "Quarterly"),
        ("technology", "Technology", "Ongoing + quarterly"),
        ("strategy", "Strategy", "Reviewed quarterly, where results feed the next Discover"),
    ],
    "rhythm_h2": "The orbit rhythm",
    "first90_h2": "First 90 days",
    "first90": TBD("MMAG's onboarding steps"),
    "own_h2": "What you own",
    "own": TBD("ownership policy for code, ad accounts, files"),
    "faq_h2": "FAQ",
    "faq": TBD("FAQ"),
    "cta": "Set it in motion",
}

# ------------------------------------------------------------------ About
ABOUT = {
    "title": "About",
    "h1": "The gravity has names.",
    "quote": "I started MMAG because I saw great products failing due to bad branding. We exist to fix that by combining strategy, design, and tech to give brands the unfair advantage they deserve.",
    "quote_by": ("Rushikesh Kate", "Founder & CEO"),
    "india": "Headquartered in Kothrud, Pune. Serving brands across Real Estate, HealthCare, FMCG, Tech & Manufacturing.",
    "usa": "Trusted by brands in the USA: CloudSufi, The Spark, Matr Boomie.",
    "values": [
        ("Strategy first.", "We don't start with Figma. We start with your business goals."),
        ("Design with purpose.", "Every pixel serves a reason: clarity, trust, or conversion."),
        ("Results that show.", "We measure success in traffic, leads, revenue, not likes."),
    ],
    "culture": "Work hard. Celebrate harder.",
    "since": "Since 2018",
}
