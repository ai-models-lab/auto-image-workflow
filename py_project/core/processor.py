from pathlib import Path
from PIL import Image
from utils.helpers import logger

class ImageProcessor:
    """Class to handle local post-processing of images such as resizing or format conversion."""
    
    @staticmethod
    def save_bytes_to_file(image_bytes: bytes, output_path: Path) -> Path:
        """Save raw bytes to a file."""
        try:
            with open(output_path, "wb") as f:
                f.write(image_bytes)
            logger(f"Raw image saved to {output_path}")
            return output_path
        except Exception as e:
            logger(f"Failed to save image bytes: {e}", "ERROR")
            raise e
            
    @staticmethod
    def resize_image(image_path: Path, max_width: int, max_height: int, output_path: Path = None) -> Path:
        """Resize image while keeping its aspect ratio using Pillow."""
        if not output_path:
            output_path = image_path
            
        try:
            with Image.open(image_path) as img:
                img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)
                img.save(output_path)
                logger(f"Resized image saved to {output_path} ({img.width}x{img.height})")
                return output_path
        except Exception as e:
            logger(f"Failed to resize image {image_path}: {e}", "ERROR")
            return image_path
