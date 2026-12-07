"""Local scholarship checker. Run with python app.py."""
import json
import math
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_from_directory

ROOT = Path(__file__).resolve().parent
app = Flask(__name__, template_folder=str(ROOT), static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

STATES = sorted("""Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal|Andaman and Nicobar Islands|Chandigarh|Dadra and Nagar Haveli and Daman and Diu|Delhi|Jammu and Kashmir|Ladakh|Lakshadweep|Puducherry""".split("|"))
CATEGORIES = ["General", "SC", "ST", "OBC", "EWS"]
EDUCATION = ["Class 9", "Class 10", "Class 11", "Class 12", "Diploma",
             "Undergraduate", "Postgraduate", "Doctoral"]


@app.get("/")
def home():
    return render_template("index.html", states=STATES, categories=CATEGORIES,
                           levels=EDUCATION)


@app.get("/style.css")
@app.get("/script.js")
def assets():
    return send_from_directory(ROOT, request.path.lstrip("/"))


def validate(student):
    if not isinstance(student, dict):
        return "Please send a student profile."
    name = student.get("name")
    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 100:
        return "Enter a student name of 1 to 100 characters."
    for field, options in [("state", STATES), ("category", CATEGORIES),
                           ("education", EDUCATION)]:
        if student.get(field) not in options:
            return f"Choose a valid {field}."
    for field, low, high in [("age", 1, 120), ("income", 0, 9007199254740991),
                             ("marks", 0, 100)]:
        value = student.get(field)
        if type(value) not in (float, int) or not low <= value <= high:
            return f"Enter a valid {field} between {low} and {high}."
        if field != "marks" and value != math.floor(value):
            return f"Enter {field} as a whole number."
    return None


def check_eligibility(student, scheme):
    # A null limit or an empty list means this rule imposes no restriction.
    for rule, field in [("min_age", "age"), ("min_marks", "marks")]:
        if scheme[rule] is not None and student[field] < scheme[rule]:
            return False
    for rule, field in [("max_age", "age"), ("max_income", "income")]:
        if scheme[rule] is not None and student[field] > scheme[rule]:
            return False
    if scheme.get("income_exclusive") and student["income"] == scheme["max_income"]:
        return False
    for rule, field in [("categories", "category"), ("states", "state"),
                        ("education", "education")]:
        if scheme[rule] and student[field] not in scheme[rule]:
            return False
    return True


@app.post("/api/eligibility")
def eligibility():
    student = request.get_json(silent=True)
    error = validate(student)
    if error:
        return jsonify(error=error), 400
    with (ROOT / "data.json").open(encoding="utf-8-sig") as file:
        schemes = json.load(file)
    confirmed = student.get("confirmed", [])
    conditions = {condition for scheme in schemes for condition in scheme["extra"]}
    if not isinstance(confirmed, list) or any(
        not isinstance(item, str) or item not in conditions for item in confirmed
    ):
        return jsonify(error="Choose valid additional requirements."), 400

    matches = []
    pending = []
    for scheme in schemes:
        if check_eligibility(student, scheme):
            # Only count a match after every additional condition is confirmed.
            if all(condition in confirmed for condition in scheme["extra"]):
                matches.append(scheme)
            else:
                pending.append(scheme)
    return jsonify(matches=matches, pending=pending)


if __name__ == "__main__":
    app.run()

