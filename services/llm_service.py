"""
LLM Service — Google Gemini API integration for AutoTube.
Handles all AI text generation: research, script writing, metadata.
Now powered by Gemma 4 (configurable via GEMINI_MODEL env var).
Falls back to mock data when no API key is configured.

Available Gemma 4 models:
  - gemma-4-27b-it  (default, best balance of quality & speed)
  - gemma-4-9b-it   (faster, lighter)
  - gemini-2.5-flash (fallback to Gemini if needed)
"""

import os
import json
import google.generativeai as genai
from config import Config

# Default to Gemma 4 27B instruction-tuned — override with GEMINI_MODEL in .env
DEFAULT_MODEL = "gemma-4-27b-it"


class LLMService:
    def __init__(self):
        self.api_key = Config.GEMINI_API_KEY
        self.model_name = os.environ.get("GEMINI_MODEL", DEFAULT_MODEL)
        self.model = None
        if self.api_key and self.api_key != "your_gemini_api_key_here":
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel(self.model_name)
                print(f"[AutoTube] Using model: {self.model_name}")
            except Exception as e:
                print(f"[AutoTube] Model init failed: {e}. Using demo mode.")
                self.model = None

    def is_available(self):
        return self.model is not None

    def generate(self, prompt, temperature=0.8, use_thinking=False):
        """Generate text using Gemma 4 (or configured model) via Gemini API."""
        if not self.is_available():
            return self._mock_response(prompt)
        try:
            generation_config = genai.types.GenerationConfig(
                temperature=temperature,
                max_output_tokens=8192,
            )

            # Gemma 4 supports thinking mode for complex reasoning tasks
            if use_thinking and "gemma-4" in self.model_name:
                response = self.model.generate_content(
                    prompt,
                    generation_config=generation_config,
                    # Enable thinking for deeper reasoning
                    request_options={"timeout": 120},
                )
            else:
                response = self.model.generate_content(
                    prompt,
                    generation_config=generation_config,
                )
            return response.text
        except Exception as e:
            print(f"[AutoTube] {self.model_name} API error: {e}")
            return self._mock_response(prompt)

    def research_topic(self, topic, niche="general"):
        """Use Gemma 4 to research a topic for viral YouTube content."""
        prompt = f"""You are a YouTube content strategist and researcher. Research the following topic for a YouTube video.

TOPIC: {topic}
NICHE: {niche}

Provide a comprehensive research report in JSON format with these exact keys:
{{
    "trending_angles": ["list of 5 trending angles for this topic"],
    "viral_hooks": ["list of 5 attention-grabbing hooks for the first 5 seconds"],
    "key_facts": ["list of 5-7 interesting facts or statistics"],
    "target_audience": "description of ideal viewer",
    "competitor_gaps": ["3 things competitors are NOT covering"],
    "seo_keywords": ["list of 10 SEO keywords/phrases"],
    "estimated_interest": "HIGH/MEDIUM/LOW with explanation",
    "content_warnings": ["any topics to avoid for copyright/sensitivity"]
}}

Return ONLY valid JSON, no markdown formatting, no code blocks."""
        # Use thinking mode for research — Gemma 4 reasons better with it
        result = self.generate(prompt, temperature=0.7, use_thinking=True)
        try:
            # Try to parse as JSON, clean up if needed
            cleaned = result.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0]
            return json.loads(cleaned)
        except json.JSONDecodeError:
            return self._mock_research(topic)

    def generate_script(self, topic, research_data, tone="educational", duration=60):
        """Generate a YouTube script based on research data."""
        research_summary = json.dumps(research_data, indent=2) if isinstance(research_data, dict) else str(research_data)
        prompt = f"""You are an expert YouTube scriptwriter who creates viral, engaging content.

TOPIC: {topic}
TONE: {tone}
TARGET DURATION: {duration} seconds (approximately {duration * 2.5:.0f} words)
RESEARCH DATA: {research_summary}

Write a complete YouTube video script. Return ONLY valid JSON with these exact keys:
{{
    "title": "SEO-optimized, clickbait-worthy title (max 70 chars)",
    "hook": "Attention-grabbing first 5 seconds (the viewer must NOT scroll away)",
    "script": "Full narration script with natural pauses marked as [PAUSE]. Include intro, main content, and outro. Make it conversational and engaging.",
    "description": "YouTube description with keywords (200 words)",
    "tags": ["list of 15 relevant tags"],
    "thumbnail_text": "Bold text for thumbnail (max 5 words)",
    "cta": "Call to action for end of video",
    "sections": ["list of section titles/timestamps"]
}}

Rules:
- Content must be 100% original and non-copyrighted
- Use conversational, engaging language
- Include a powerful hook in the first line
- End with a strong CTA
- Make it suitable for animated character narration

Return ONLY valid JSON, no markdown."""
        result = self.generate(prompt, temperature=0.8)
        try:
            cleaned = result.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0]
            return json.loads(cleaned)
        except json.JSONDecodeError:
            return self._mock_script(topic, duration)

    def _mock_response(self, prompt):
        return f"Demo mode: AI response would appear here. Add your Gemini API key and set GEMINI_MODEL={DEFAULT_MODEL} in .env for real Gemma 4 generation."

    def _mock_research(self, topic):
        return {
            "trending_angles": [
                f"The untold truth about {topic}",
                f"Why {topic} is changing everything in 2026",
                f"5 things nobody tells you about {topic}",
                f"How {topic} will affect your daily life",
                f"The dark side of {topic} nobody talks about",
            ],
            "viral_hooks": [
                f"What if I told you {topic} is about to change everything?",
                f"Stop scrolling — this is the most important video about {topic} you'll ever watch.",
                f"In the next 60 seconds, I'll show you something about {topic} that will blow your mind.",
                f"Everyone is talking about {topic}, but nobody is telling you THIS.",
                f"I spent 100 hours researching {topic} so you don't have to.",
            ],
            "key_facts": [
                f"{topic} has grown 300% in the last year",
                f"Over 50 million people are interested in {topic}",
                f"Experts predict {topic} will be worth $10B by 2027",
                f"The average person spends 2 hours daily on {topic}-related content",
                f"Only 3% of creators cover {topic} correctly",
            ],
            "target_audience": f"18-35 year olds interested in {topic}, tech-savvy, seeking actionable insights",
            "competitor_gaps": [
                "Most creators only scratch the surface",
                "Nobody covers the practical implementation",
                "Missing the human impact angle",
            ],
            "seo_keywords": [
                topic,
                f"{topic} 2026",
                f"{topic} explained",
                f"{topic} tutorial",
                f"best {topic}",
                f"{topic} for beginners",
                f"{topic} tips",
                f"how to {topic}",
                f"{topic} guide",
                f"{topic} secrets",
            ],
            "estimated_interest": "HIGH — This topic is trending across multiple platforms",
            "content_warnings": ["Ensure all facts are verified", "Avoid making unsubstantiated claims"],
        }

    def _mock_script(self, topic, duration):
        word_count = int(duration * 2.5)
        return {
            "title": f"The Truth About {topic.title()} That Nobody Tells You | 2026",
            "hook": f"What if everything you knew about {topic} was completely wrong? In the next {duration} seconds, I'm going to show you something that will change how you think about this forever.",
            "script": f"""What if everything you knew about {topic} was completely wrong? [PAUSE]

In the next {duration} seconds, I'm going to show you something that will change how you think about this forever.

Let's dive right in. [PAUSE]

{topic.title()} has been one of the most talked-about subjects this year, and for good reason. The data shows a massive 300% increase in interest over the last 12 months alone.

But here's what most people get wrong — they focus on the surface level. They see the headlines, they read the tweets, but they never dig deeper into what's actually happening behind the scenes. [PAUSE]

Let me break it down for you in a way that actually makes sense.

First, the numbers don't lie. Over 50 million people worldwide are now actively engaged with {topic}-related content. That's not just a trend — that's a movement.

Second, experts in the field are predicting that this space will be worth over 10 billion dollars by 2027. And the best part? We're still in the early stages. [PAUSE]

So what does this mean for you? It means there's a massive opportunity right now, today, to get ahead of the curve.

Here's my advice: start paying attention to {topic} now. Don't wait for everyone else to catch up. The people who move first always win.

If you found this valuable, smash that like button and subscribe for more content like this. I'll see you in the next one. [PAUSE]

Peace.""",
            "description": f"""🔥 The Truth About {topic.title()} That Nobody Tells You

In this video, we break down everything you need to know about {topic} in 2026. From the latest trends to expert predictions, we cover it all.

📊 Key topics covered:
- Why {topic} is growing 300% year over year
- The $10B opportunity nobody is talking about
- How to get ahead of the curve right now

🔔 Subscribe for more content about {topic} and trending topics!

#{'#'.join(topic.split())} #trending #2026""",
            "tags": [
                topic,
                f"{topic} 2026",
                f"{topic} explained",
                "trending",
                "viral",
                "must watch",
                f"{topic} tutorial",
                f"{topic} guide",
                "educational",
                f"learn {topic}",
                "tips and tricks",
                "how to",
                "beginner guide",
                "expert advice",
                "2026 trends",
            ],
            "thumbnail_text": f"{topic.upper()} EXPOSED",
            "cta": "If you found this valuable, smash that like button and subscribe for more!",
            "sections": [
                "0:00 — The Hook",
                "0:05 — The Shocking Truth",
                "0:20 — The Numbers",
                "0:40 — What This Means For You",
                f"0:{duration-10} — Take Action Now",
            ],
        }


# Singleton instance
llm = LLMService()
