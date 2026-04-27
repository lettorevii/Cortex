import requests
import json
import time
from typing import Dict, Any
from app.core.config import settings
from app.services.cv_analysis_prompts import (
    SYSTEM_PROMPT,
    USER_PROMPT_TEMPLATE,
    MODEL_PARAMETERS,
    RETRY_CONFIG,
    FIELD_DESCRIPTIONS
)


class CVAnalysisService:
    def __init__(self):
        self.api_url = settings.OPENWEBUI_API_URL
        self.api_key = settings.OPENWEBUI_API_KEY
        self.model = settings.OPENWEBUI_MODEL

    def validate_response(self, data: Dict[str, Any]) -> bool:
        """Validate AI response structure and content"""
        if not isinstance(data, dict):
            return False

        # Check if all required fields exist
        for field, config in FIELD_DESCRIPTIONS.items():
            if field not in data:
                return False

            value = data[field]

            # Check type
            if value is not None and not isinstance(value, str):
                return False

            # Check max length
            if isinstance(value, str) and len(value) > config["max_length"]:
                return False

        return True

    def clean_json_response(self, content: str) -> str:
        """Aggressively clean AI response to extract pure JSON"""
        content = content.strip()

        # Remove markdown code blocks
        content = content.replace("```json", "").replace("```", "").strip()

        # Remove any text before first {
        if "{" in content:
            content = content[content.find("{"):]

        # Remove any text after last }
        if "}" in content:
            content = content[:content.rfind("}") + 1]

        return content.strip()

    def analyze_cv(self, cv_text: str, filename: str) -> Dict[str, Any]:
        """Analyze CV text using OpenWebUI API with retry mechanism"""
        if len(cv_text) > 4000:
            cv_text = cv_text[:4000]

        # Format prompt
        prompt = USER_PROMPT_TEMPLATE.format(
            filename=filename,
            cv_text=cv_text
        )

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False,
            **MODEL_PARAMETERS
        }

        # Retry mechanism
        last_error = None
        for attempt in range(RETRY_CONFIG["max_retries"] + 1):
            try:
                print(f"CV Analysis Attempt {attempt + 1}/{RETRY_CONFIG['max_retries'] + 1} for {filename}")

                response = requests.post(
                    f"{self.api_url}/api/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=RETRY_CONFIG["timeout"]
                )

                print(f"OpenWebUI Response Status: {response.status_code}")

                if response.status_code != 200:
                    raise Exception(f"OpenWebUI API error: {response.status_code} - {response.text}")

                result = response.json()

                # Extract analysis from OpenAI-compatible response
                if "choices" not in result or len(result["choices"]) == 0:
                    raise Exception("Invalid response format from OpenWebUI")

                content = result["choices"][0]["message"]["content"].strip()
                print(f"Raw AI Response (first 200 chars): {content[:200]}")

                # Clean response
                cleaned_content = self.clean_json_response(content)
                print(f"Cleaned Content (first 200 chars): {cleaned_content[:200]}")

                # Parse JSON
                try:
                    analysis_data = json.loads(cleaned_content)
                except json.JSONDecodeError as e:
                    print(f"JSON Parse Error: {e}")
                    print(f"Problematic content: {cleaned_content[:500]}")
                    raise Exception(f"Failed to parse AI response as JSON: {str(e)}")

                # Validate response
                if not self.validate_response(analysis_data):
                    raise Exception("AI response validation failed - missing or invalid fields")

                # Ensure all required fields exist and clean them
                required_fields = list(FIELD_DESCRIPTIONS.keys())

                for field in required_fields:
                    if field not in analysis_data:
                        analysis_data[field] = None
                    # Convert empty strings to None
                    elif analysis_data[field] == "":
                        analysis_data[field] = None
                    # Ensure strings are properly formatted
                    elif isinstance(analysis_data[field], str):
                        analysis_data[field] = analysis_data[field].strip()

                print(f"✅ Successfully analyzed CV: {filename}")
                return analysis_data

            except Exception as e:
                last_error = e
                print(f"❌ Attempt {attempt + 1} failed: {str(e)}")

                # If not last attempt, wait before retry
                if attempt < RETRY_CONFIG["max_retries"]:
                    print(f"Retrying in {RETRY_CONFIG['retry_delay']} seconds...")
                    time.sleep(RETRY_CONFIG["retry_delay"])
                else:
                    print(f"All retry attempts exhausted for {filename}")

        # If all retries failed, raise the last error
        raise Exception(f"CV analysis failed after {RETRY_CONFIG['max_retries'] + 1} attempts: {str(last_error)}")


cv_analysis_service = CVAnalysisService()