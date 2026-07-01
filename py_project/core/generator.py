import base64
from google import genai
from google.genai import types
from config.settings import GEMINI_API_KEY, DEFAULT_MODEL, DEFAULT_PROMPT_ENHANCEMENT_MODEL
from utils.helpers import logger

class GeminiImageGenerator:
    """Class to handle Gemini API connections for image generation & prompt enhancement."""
    
    def __init__(self, api_key: str = None):
        key = api_key or GEMINI_API_KEY
        if not key:
            raise ValueError("GEMINI_API_KEY is not configured! Please set it in your environment or .env file.")
        
        # Instantiate Google GenAI client
        self.client = genai.Client(api_key=key)
        logger("Gemini GenAI Client successfully initialized.")
        
    def enrich_prompt(self, base_prompt: str) -> str:
        """Use Gemini 3.5 Flash to automatically rewrite and enrich a simple prompt into a highly descriptive T2I prompt."""
        logger(f"Enhancing prompt: '{base_prompt}'...")
        system_instruction = (
            "You are an expert prompt engineer for Text-to-Image AI models like Imagen 3. "
            "Your task is to rewrite the input user prompt to be highly detailed, evocative, descriptive, "
            "and visually beautiful. Add details about composition, lighting, style, colors, and textures. "
            "Output ONLY the final expanded prompt. Do not write any explanations or conversational preambles."
        )
        
        try:
            response = self.client.models.generate_content(
                model=DEFAULT_PROMPT_ENHANCEMENT_MODEL,
                contents=f"Enrich this prompt: {base_prompt}",
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.7
                )
            )
            enriched = response.text.strip()
            logger(f"Enriched Prompt Output: '{enriched[:80]}...'")
            return enriched
        except Exception as e:
            logger(f"Prompt enhancement failed: {e}. Using original prompt.", "WARN")
            return base_prompt

    def generate_image(self, prompt: str, aspect_ratio: str = "1:1", model: str = DEFAULT_MODEL) -> bytes:
        """Call Gemini Image Generation API to create an image, returning the binary content."""
        logger(f"Requesting image generation with model '{model}', prompt: '{prompt[:60]}...'")
        
        try:
            response = self.client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    image_config=types.ImageConfig(
                        aspect_ratio=aspect_ratio,
                    )
                )
            )
            
            # Find the image part in response candidates
            for candidate in response.candidates:
                for part in candidate.content.parts:
                    if part.inline_data:
                        # Return decoded bytes
                        return base64.b64decode(part.inline_data.data)
                        
            raise ValueError("No image data found in the Gemini response candidate parts.")
            
        except Exception as e:
            logger(f"Gemini image generation failed: {e}", "ERROR")
            raise e
