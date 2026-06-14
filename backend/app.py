import os
import json
import sqlite3
from datetime import datetime
from io import BytesIO

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from groq import Groq
from dotenv import load_dotenv
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT

load_dotenv()

app = Flask(__name__)
CORS(app)

# ---------- Database ----------

DB_PATH = os.path.join(os.path.dirname(__file__), "scam_shield.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                message TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                category TEXT NOT NULL,
                red_flags TEXT NOT NULL,
                explanation TEXT NOT NULL,
                recommendations TEXT NOT NULL,
                verdict TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()


init_db()

# ---------- Groq ----------

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

ANALYSIS_PROMPT = """You are an expert cybersecurity analyst specializing in scam and phishing detection.

Analyze the following message and return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:

{{
  "risk_score": <integer 0-100>,
  "category": "<short category name, e.g. Banking Phishing, Romance Scam, Tech Support Scam, Lottery Scam, etc.>",
  "red_flags": ["<flag 1>", "<flag 2>", ...],
  "explanation": "<2-4 sentence detailed explanation>",
  "recommendations": ["<action 1>", "<action 2>", ...],
  "verdict": "<one of: Likely Safe, Suspicious, Likely Scam, Highly Likely Scam>"
}}

Message to analyze:
\"\"\"
{message}
\"\"\"
"""


def analyze_with_groq(message: str) -> dict:
    client = Groq(api_key=GROQ_API_KEY)
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": ANALYSIS_PROMPT.format(message=message),
            }
        ],
        temperature=0.2,
        max_tokens=1024,
    )
    raw = response.choices[0].message.content.strip()
    # Strip markdown code fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


# ---------- Routes ----------

@app.route("/api/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()

    if not message:
        return jsonify({"error": "Message is required"}), 400

    if not GROQ_API_KEY:
        return jsonify({"error": "GROQ_API_KEY is not configured on the server"}), 500

    try:
        result = analyze_with_groq(message)
    except json.JSONDecodeError as e:
        return jsonify({"error": f"Failed to parse AI response: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    now = datetime.utcnow().isoformat()
    with get_db() as conn:
        cursor = conn.execute(
            """INSERT INTO analyses
               (message, risk_score, category, red_flags, explanation, recommendations, verdict, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                message,
                result["risk_score"],
                result["category"],
                json.dumps(result["red_flags"]),
                result["explanation"],
                json.dumps(result["recommendations"]),
                result["verdict"],
                now,
            ),
        )
        conn.commit()
        analysis_id = cursor.lastrowid

    return jsonify({**result, "id": analysis_id, "created_at": now})


@app.route("/api/history", methods=["GET"])
def history():
    limit = min(int(request.args.get("limit", 50)), 200)
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()

    results = []
    for row in rows:
        item = dict(row)
        item["red_flags"] = json.loads(item["red_flags"])
        item["recommendations"] = json.loads(item["recommendations"])
        results.append(item)

    return jsonify(results)


@app.route("/api/history/<int:analysis_id>", methods=["DELETE"])
def delete_analysis(analysis_id):
    with get_db() as conn:
        conn.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,))
        conn.commit()
    return jsonify({"success": True})


@app.route("/api/history", methods=["DELETE"])
def clear_history():
    with get_db() as conn:
        conn.execute("DELETE FROM analyses")
        conn.commit()
    return jsonify({"success": True})


@app.route("/api/report/<int:analysis_id>", methods=["GET"])
def download_report(analysis_id):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM analyses WHERE id = ?", (analysis_id,)
        ).fetchone()

    if not row:
        return jsonify({"error": "Analysis not found"}), 404

    item = dict(row)
    item["red_flags"] = json.loads(item["red_flags"])
    item["recommendations"] = json.loads(item["recommendations"])

    pdf_buffer = build_pdf(item)
    pdf_buffer.seek(0)

    return send_file(
        pdf_buffer,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=f"scam_report_{analysis_id}.pdf",
    )


# ---------- PDF Builder ----------

def build_pdf(item: dict) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "Title",
        parent=styles["Title"],
        fontSize=22,
        textColor=colors.HexColor("#6366f1"),
        alignment=TA_CENTER,
        spaceAfter=6,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=10,
        textColor=colors.HexColor("#94a3b8"),
        alignment=TA_CENTER,
        spaceAfter=16,
    )
    section_style = ParagraphStyle(
        "Section",
        parent=styles["Heading2"],
        fontSize=13,
        textColor=colors.HexColor("#e2e8f0"),
        spaceBefore=14,
        spaceAfter=6,
        borderPad=4,
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontSize=10,
        textColor=colors.HexColor("#cbd5e1"),
        leading=15,
    )
    bullet_style = ParagraphStyle(
        "Bullet",
        parent=body_style,
        leftIndent=16,
        bulletIndent=6,
    )

    score = item["risk_score"]
    if score >= 75:
        score_color = colors.HexColor("#ef4444")
    elif score >= 45:
        score_color = colors.HexColor("#f97316")
    else:
        score_color = colors.HexColor("#22c55e")

    elements = []

    # Header
    elements.append(Paragraph("🛡 AI Scam Shield", title_style))
    elements.append(Paragraph("Scam & Phishing Analysis Report", subtitle_style))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#334155")))
    elements.append(Spacer(1, 12))

    # Summary table
    verdict_colors = {
        "Likely Safe": "#22c55e",
        "Suspicious": "#f59e0b",
        "Likely Scam": "#f97316",
        "Highly Likely Scam": "#ef4444",
    }
    v_color = verdict_colors.get(item["verdict"], "#94a3b8")

    table_data = [
        ["Risk Score", "Category", "Verdict"],
        [
            Paragraph(f'<font color="{score_color.hexval() if hasattr(score_color,"hexval") else "#ef4444"}">{score}/100</font>', body_style),
            Paragraph(item["category"], body_style),
            Paragraph(f'<font color="{v_color}">{item["verdict"]}</font>', body_style),
        ],
    ]
    t = Table(table_data, colWidths=["30%", "40%", "30%"])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e293b")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#94a3b8")),
        ("FONTSIZE", (0, 0), (-1, 0), 9),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#0f172a")]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#334155")),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    elements.append(t)
    elements.append(Spacer(1, 16))

    # Analyzed message
    elements.append(Paragraph("Analyzed Message", section_style))
    msg_preview = item["message"][:500] + ("..." if len(item["message"]) > 500 else "")
    elements.append(Paragraph(msg_preview.replace("\n", "<br/>"), body_style))
    elements.append(Spacer(1, 8))

    # Red flags
    elements.append(Paragraph("Red Flags Detected", section_style))
    for flag in item["red_flags"]:
        elements.append(Paragraph(f"• {flag}", bullet_style))
    elements.append(Spacer(1, 8))

    # Explanation
    elements.append(Paragraph("Detailed Explanation", section_style))
    elements.append(Paragraph(item["explanation"], body_style))
    elements.append(Spacer(1, 8))

    # Recommendations
    elements.append(Paragraph("Recommended Actions", section_style))
    for rec in item["recommendations"]:
        elements.append(Paragraph(f"✓ {rec}", bullet_style))
    elements.append(Spacer(1, 16))

    # Footer
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#334155")))
    elements.append(Spacer(1, 6))
    generated_at = item.get("created_at", datetime.utcnow().isoformat())
    elements.append(
        Paragraph(f"Generated by AI Scam Shield • {generated_at[:19].replace('T', ' ')} UTC", subtitle_style)
    )

    doc.build(elements)
    return buffer


if __name__ == "__main__":
    app.run(debug=True, port=5000)
