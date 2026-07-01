import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Base directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Output directory for generated images
OUTPUT_DIR = BASE_DIR / "output"
OUTPUT_DIR.mkdir(exist_ok=True)

# API Configurations
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Generation settings
DEFAULT_MODEL = "gemini-3.1-flash-lite-image"
DEFAULT_PROMPT_ENHANCEMENT_MODEL = "gemini-3.5-flash"
DEFAULT_ASPECT_RATIO = "1:1"  # Options: "1:1", "3:4", "4:3", "9:16", "16:9"

# Retry parameters for API calls
MAX_RETRIES = 3
RETRY_DELAY = 2  # seconds
