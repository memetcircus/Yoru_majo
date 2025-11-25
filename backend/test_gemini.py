"""
Test script to verify Gemini 2.5 Flash API is working
"""
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
print(f"API Key present: {bool(api_key)}")
print(f"API Key (first 10 chars): {api_key[:10] if api_key else 'None'}...")

genai.configure(api_key=api_key)
model = genai.GenerativeModel('gemini-2.5-flash')

print("\nTesting Gemini 2.5 Flash...")
response = model.generate_content(
    "Return this exact JSON: {\"test\": \"success\"}",
    generation_config=genai.types.GenerationConfig(
        temperature=0.5,
        max_output_tokens=100,
    )
)

print(f"\nResponse object type: {type(response)}")
print(f"Has .text attribute: {hasattr(response, 'text')}")
print(f"Has .candidates attribute: {hasattr(response, 'candidates')}")

try:
    text = response.text
    print(f"\nUsing response.text: SUCCESS")
    print(f"Text: {text}")
except Exception as e:
    print(f"\nUsing response.text: FAILED - {e}")
    print(f"Trying candidates...")
    if hasattr(response, 'candidates'):
        for i, candidate in enumerate(response.candidates):
            print(f"  Candidate {i}: {candidate}")
            if hasattr(candidate, 'content'):
                print(f"    Content: {candidate.content}")
                if hasattr(candidate.content, 'parts'):
                    for j, part in enumerate(candidate.content.parts):
                        print(f"      Part {j}: {part}")
                        if hasattr(part, 'text'):
                            print(f"        Text: {part.text}")
