from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.schema import StrOutputParser
from utils import settings
import json
import re
import datetime

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",  # Updated to a currently supported model
    temperature=0.2,
    api_key=settings.GEMINI_API_KEY
)

def generate_milestones(objective: str, payout: float, due_date: str, description: str) -> dict:
    today_date = datetime.datetime.now().isoformat() 
    print(settings.GEMINI_API_KEY)
    prompt_template = PromptTemplate(
        input_variables=["objective", "payout", "due_date", "today_date", "description"],
        template="""
You are a project planner AI.
The employer has the following objective: "{objective}".
The description is: {description}.
The total payout for the project is: ${payout}.
The due date for the project is: {due_date}, today's date is {today_date}.

Generate at least 6 milestones in valid JSON format with the following schema:

{{
  "milestones": [
    {{
      "id": 1,
      "title": "Detailed milestone title",
      "days": 5,
      "payout": 800,
      "type": "documentation | code | testing",
      "status": "Pending",
      "due_date": "YYYY-MM-DD"
    }}
  ]
}}

- Ensure payouts sum to exactly ${payout}.
- Each milestone has realistic duration and final milestone is the due date.
- Use varied types (documentation, code, testing).
- Return ONLY the JSON, no explanation.
"""
    )

    # Format the prompt
    prompt_text = prompt_template.format(objective=objective, payout=payout, due_date=due_date, today_date=today_date, description=description)

    # Run LLM
    raw_output = llm.invoke(prompt_text).content

    # Clean output (strip ```json blocks)
    cleaned = raw_output.strip()
    cleaned = re.sub(r"^```json\s*", "", cleaned)
    cleaned = re.sub(r"```$", "", cleaned).strip()
    # print("Cleaned milestones output:", repr(cleaned))
    milestones_dict = json.loads(cleaned)
    return milestones_dict


if __name__ == "__main__":
    objective = "Develop a web application for task management with user authentication, task creation, editing, deletion, and real-time collaboration features."
    payout = 5000
    milestones = generate_milestones(objective, payout)
    print(milestones)