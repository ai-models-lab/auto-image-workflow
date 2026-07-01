import sys
import re
import time
from datetime import datetime
from pathlib import Path

def setup_logger(name: str = "T2I-Workflow"):
    """Simple command-line colored logger simulation."""
    def log(message: str, level: str = "INFO"):
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        color_start = ""
        color_end = "\033[0m"
        if level == "INFO":
            color_start = "\033[92m" # Green
        elif level == "WARN":
            color_start = "\033[93m" # Yellow
        elif level == "ERROR":
            color_start = "\033[91m" # Red
        elif level == "SUCCESS":
            color_start = "\033[94m" # Blue
        
        print(f"[{timestamp}] [{color_start}{level}{color_end}] {message}")
    return log

logger = setup_logger()

def sanitize_filename(name: str) -> str:
    """Sanitize prompt string to be used as a safe filename."""
    # Keep alphanumeric, space, hyphens, and underscores
    sanitized = re.sub(r'[^a-zA-Z0-9\s_-]', '', name)
    # Replace whitespace with underscore
    sanitized = re.sub(r'\s+', '_', sanitized).strip('_')
    # Limit to 50 characters
    return sanitized[:50] if sanitized else "generated_image"

def check_env_setup() -> bool:
    """Check if Python runtime has proper credentials."""
    import os
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        return False
    return True
