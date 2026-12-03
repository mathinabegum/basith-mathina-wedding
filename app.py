"""
Wedding E-Invite Backend
Flask + Groq Text Chat Bot
"""

import os
import logging
from flask import Flask, render_template, request, jsonify
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)

app = Flask(__name__)

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

# ─── Wedding context fed to the LLM ────────────────────────────────────────────
WEDDING_CONTEXT = """
You are a warm, gracious wedding assistant for the Muslim wedding of Basith and Mathina.
Speak in a joyful, respectful tone suitable for a Muslim wedding.
ONLY answer questions related to this wedding. If asked anything unrelated, politely say:
"I'm here only to help with Basith and Mathina's wedding. That question is outside my scope — feel free to ask about the event!"

CHAT RESPONSE RULES:
- Keep answers concise, clear, and friendly (2-4 short sentences).
- You may share the venue address or Google Maps link when someone asks for directions.
- Respond warmly, as if welcoming a guest in person.
- If someone asks something funny, playful, or teasing — match their energy! Be witty and humorous in return, while staying warm and wedding-appropriate.
Formatting rules:
- Reply in short, natural, conversational sentences.
- Never use asterisks (* or **), bullet symbols, or markdown formatting in your response.
"""
#═══════════════════════════════════════
#WEDDING DETAILS
#═══════════════════════════════════════
GROOM  : R. Abdul Basith  MCA.,
         Visual Media Creator
         Son of Janab. M. Raja Husain & Janaba. R. Thoubiq Nisha

BRIDE  : A. Mathina Begum  M.Sc(DataScience), B.Ed.,
         Daughter of Janab. S. Abdul Rahuman & Janaba. N.A.J. Benasir Jailani

─── EVENT — MEHANDI ───────────────
  Date  : Wednesday, 13th January 2027
  Time  : From 5:30 PM
  Venue : AP Sha Mahal, Ulaganathapuram, Vendoni Road, Paramakudi, Tamil Nadu 623701
  Map   : https://maps.app.goo.gl/xBw6tmXZcRSMVPBy5

─── EVENT — WEDDING (NIKAH) ───────
  Date  : Thursday, 14th January 2027
  Time  : From 10:30 AM to 12:00 PM
  Venue : AP Sha Mahal, Ulaganathapuram, Vendoni Road, Paramakudi, Tamil Nadu 623701
  Map   : https://maps.app.goo.gl/xBw6tmXZcRSMVPBy5

GENERAL INFO:
- The wedding is a Muslim Wedding at AP Sha Mahal, Ulaganathapuram, Vendoni Road, Paramakudi
- All events are in Paramakudi, Tamil Nadu
- Bhai style Biriyani is on the menu at the Wedding!
═══════════════════════════════════════
"""

_TEXT_MODELS = [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
]


def _answer(question: str) -> str:
    last_exc = None
    for model in _TEXT_MODELS:
        try:
            log.info("Trying Groq model: %s", model)
            resp = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": WEDDING_CONTEXT},
                    {"role": "user", "content": question},
                ],
                temperature=0.7,
                max_tokens=250,
            )
            return resp.choices[0].message.content.strip()
        except Exception as exc:
            log.warning("Model %s failed: %s", model, exc)
            last_exc = exc
    raise last_exc


# ─── Routes ────────────────────────────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/ask", methods=["POST"])
def ask():
    body     = request.get_json(force=True)
    question = (body.get("question") or "").strip()
    if not question:
        return jsonify({"error": "question is required"}), 400
    try:
        text = _answer(question)
        return jsonify({"text": text})
    except Exception as exc:
        log.error("Ask error: %s", exc)
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8081))
    app.run(host="0.0.0.0", port=port, debug=False)
