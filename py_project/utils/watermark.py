from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

def add_text_watermark(image_path: Path, watermark_text: str, output_path: Path = None) -> Path:
    """Add a simple text watermark in the bottom-right corner of the image using Pillow."""
    if not output_path:
        output_path = image_path
        
    try:
        with Image.open(image_path) as img:
            # Create a copy to perform editing
            watermarked = img.copy()
            draw = ImageDraw.Draw(watermarked)
            
            width, height = img.size
            
            # Choose a simple font scale relative to height
            font_size = max(12, int(height * 0.03))
            
            # Draw standard overlay shadow first, then the text
            # Positioning bottom right
            margin = 20
            text_position = (width - len(watermark_text) * font_size * 0.6 - margin, height - font_size - margin)
            
            draw.text((text_position[0] + 1, text_position[1] + 1), watermark_text, fill=(0, 0, 0, 150))
            draw.text(text_position, watermark_text, fill=(255, 255, 255, 200))
            
            watermarked.save(output_path)
            return output_path
    except Exception as e:
        print(f"Error adding watermark: {e}")
        return image_path
