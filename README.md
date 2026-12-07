# Scholarship & Government Scheme Eligibility Checker

A local Flask application that helps students shortlist central and Karnataka schemes. Enter a student profile, compare it with published criteria, and follow a matching scheme’s official application link.

## Problem statement

Students often need to read several portals to find schemes that cover their education level, domicile and household income. Two students with similar marks may qualify for different schemes because of category, institution or course restrictions.

## Objectives

- Collect the seven basic profile details in one form.
- Explain each result using visible rules, benefits and official sources.
- Keep scheme-specific requirements visible and count matches only after those requirements are confirmed.

## Technology stack

HTML, CSS and vanilla JavaScript provide the interface. Python and Flask validate requests and match students. A local JSON file holds the scheme catalogue. The app makes its eligibility decisions locally.

## Folder structure

The existing project directory serves as the project root. It can also be named `Scholarship-Eligibility-Checker`.

```text
Scholarship-Eligibility-Checker/
    app.py
    data.json
    index.html
    style.css
    script.js
    requirements.txt
    README.md
    .gitignore
```

## Installation and execution

Use Python 3.9 or newer. Open a terminal in the folder containing `app.py` and run

```sh
pip install -r requirements.txt
python app.py
```

Open **http://127.0.0.1:5000/** in your browser. Flask supplies the dropdown options when it renders the page. Press Ctrl+C in the terminal to stop the server.

## How the algorithm works

1. The form sends a JSON profile to the relative endpoint `POST /api/eligibility`.
2. Flask validates every field. A blank income produces an error. An income of zero is a valid value.
3. Python loads `data.json` and loops through the schemes. It compares age, marks and income against numeric limits and checks membership in the domicile, category and education lists. A failed rule skips that scheme.
4. A null numeric limit or empty list skips that particular comparison. Some remaining requirements, such as course recognition, appear as statements to confirm. Students should select only statements that apply to them.
5. The API returns two lists. `matches` contains schemes that passed all the recorded rules. `pending` contains schemes awaiting confirmation. Both lists appear under **Potential Matches**. The separate confirmed count updates immediately when you check or clear a requirement.

## Demonstration

Enter a Karnataka undergraduate student aged 18, category SC, family income ₹0 and marks 90%. Choose **Check Eligibility**, inspect a scheme’s criteria, confirm applicable statements. Change one detail to see the results clear, then run the check again. **Reset** clears the profile, confirmations and results.

## Limitations

- The catalogue covers selected schemes and pathways. The responsible department makes the final award decision after checking documents, available places and application dates.
- Eligibility checks use self-reported details. The app does not verify certificates, admission, residence or income. Check the linked official criteria for the applicable academic year before applying.
- Application links may lead to a common portal. The checker does not track live application windows, submit applications or store profiles.
- Update the records manually when official rules change. An education level such as Undergraduate can cover many courses, so read each listed course and institution requirement.
