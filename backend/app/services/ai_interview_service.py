import requests
import json
import os
from typing import Dict, Any, Optional
from datetime import datetime
from app.core.config import settings
from app.services.ai_interview_prompts import (
    INTERVIEW_SYSTEM_PROMPT,
    INTERVIEW_START_TEMPLATE,
    INTERVIEW_CONTINUE_TEMPLATE,
    INTERVIEW_EVALUATION_TEMPLATE,
    MODEL_PARAMETERS
)


class AIInterviewService:
    def __init__(self):
        self.api_url = settings.OPENWEBUI_API_URL
        self.api_key = settings.OPENWEBUI_API_KEY
        self.model = settings.OPENWEBUI_MODEL
        self.elevenlabs_api_key = settings.ELEVENLABS_API_KEY
        self.elevenlabs_voice_id = settings.ELEVENLABS_VOICE_ID

    def start_interview(self, cv_data: Dict[str, Any]) -> str:
        """Generate opening message for interview"""
        prompt = INTERVIEW_START_TEMPLATE.format(
            full_name=cv_data.get("full_name", "Aday"),
            location=cv_data.get("location", "Belirtilmemiş"),
            work_experience=cv_data.get("work_experience", "Belirtilmemiş"),
            skills=cv_data.get("skills", "Belirtilmemiş"),
            overall_summary=cv_data.get("overall_summary", "Belirtilmemiş")
        )

        return self._call_ai(prompt)

    def process_user_response(
        self,
        cv_data: Dict[str, Any],
        conversation_history: list,
        user_message: str
    ) -> str:
        """Process user response and generate next question"""
        # Format conversation history
        history_text = "\n".join([
            f"{'AI' if msg['role'] == 'ai' else 'Aday'}: {msg['content']}"
            for msg in conversation_history[-6:]  # Last 3 exchanges
        ])

        prompt = INTERVIEW_CONTINUE_TEMPLATE.format(
            full_name=cv_data.get("full_name", "Aday"),
            skills=cv_data.get("skills", "Belirtilmemiş"),
            work_experience=cv_data.get("work_experience", "Belirtilmemiş"),
            conversation_history=history_text,
            user_message=user_message
        )

        return self._call_ai(prompt)

    def evaluate_interview(
        self,
        cv_data: Dict[str, Any],
        conversation_history: list
    ) -> Dict[str, str]:
        """Evaluate interview and generate summary"""
        history_text = "\n".join([
            f"{'AI' if msg['role'] == 'ai' else 'Aday'}: {msg['content']}"
            for msg in conversation_history
        ])

        prompt = INTERVIEW_EVALUATION_TEMPLATE.format(
            full_name=cv_data.get("full_name", "Aday"),
            overall_summary=cv_data.get("overall_summary", "Belirtilmemiş"),
            conversation_history=history_text
        )

        response = self._call_ai(prompt)

        # Parse JSON response
        try:
            # Clean response
            cleaned = response.strip()
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[1].split("```")[0].strip()

            evaluation = json.loads(cleaned)
            return {
                "interview_summary": evaluation.get("interview_summary", ""),
                "evaluation_notes": evaluation.get("evaluation_notes", "")
            }
        except Exception as e:
            print(f"Failed to parse evaluation: {e}")
            return {
                "interview_summary": response,
                "evaluation_notes": ""
            }

    def text_to_speech(self, text: str) -> Optional[bytes]:
        """Convert text to speech using ElevenLabs API"""
        if not self.elevenlabs_api_key:
            print("ElevenLabs API key not configured")
            return None

        try:
            url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.elevenlabs_voice_id}"

            headers = {
                "Accept": "audio/mpeg",
                "Content-Type": "application/json",
                "xi-api-key": self.elevenlabs_api_key
            }

            data = {
                "text": text,
                "model_id": "eleven_multilingual_v2",
                "voice_settings": {
                    "stability": 0.5,
                    "similarity_boost": 0.75
                }
            }

            response = requests.post(url, json=data, headers=headers, timeout=30)

            if response.status_code == 200:
                return response.content
            else:
                print(f"ElevenLabs API error: {response.status_code} - {response.text}")
                return None

        except Exception as e:
            print(f"Text-to-speech error: {e}")
            return None

    def _call_ai(self, prompt: str) -> str:
        """Call OpenWebUI API"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": INTERVIEW_SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False,
            **MODEL_PARAMETERS
        }

        try:
            response = requests.post(
                f"{self.api_url}/api/chat/completions",
                headers=headers,
                json=payload,
                timeout=60
            )

            if response.status_code != 200:
                raise Exception(f"OpenWebUI API error: {response.status_code} - {response.text}")

            result = response.json()

            if "choices" not in result or len(result["choices"]) == 0:
                raise Exception("Invalid response format from OpenWebUI")

            content = result["choices"][0]["message"].get("content")
            if content is None:
                raise Exception("AI response content is None")

            return content.strip()

        except Exception as e:
            print(f"AI call error: {e}")
            raise Exception(f"AI service error: {str(e)}")


ai_interview_service = AIInterviewService()
