from pathlib import Path
from config.settings import OUTPUT_DIR, DEFAULT_ASPECT_RATIO
from config.styles import STYLE_PRESETS
from core.generator import GeminiImageGenerator
from core.processor import ImageProcessor
from core.workflow import AutomationWorkflowEngine
from utils.helpers import logger, sanitize_filename
from utils.watermark import add_text_watermark

def run_single_image_workflow(prompt: str, style_key: str = "none", watermark_text: str = None, aspect_ratio: str = DEFAULT_ASPECT_RATIO) -> Path:
    """Executes a single image generation pipeline."""
    
    engine = AutomationWorkflowEngine()
    
    # 1. Enrich & Style Step
    def step_enrich_and_style(ctx):
        preset = STYLE_PRESETS.get(style_key, STYLE_PRESETS["none"])
        base_prompt = prompt
        
        # Apply style prompt suffix
        if preset["prompt_suffix"]:
            base_prompt += preset["prompt_suffix"]
            
        generator = GeminiImageGenerator()
        # Call Gemini Flash to expand it
        enriched_prompt = generator.enrich_prompt(base_prompt)
        
        ctx["final_prompt"] = enriched_prompt
        ctx["filename"] = f"{sanitize_filename(prompt[:20])}_{style_key}"
        return enriched_prompt
        
    # 2. Generation Step
    def step_generate(ctx):
        generator = GeminiImageGenerator()
        img_bytes = generator.generate_image(ctx["final_prompt"], aspect_ratio=aspect_ratio)
        ctx["image_bytes"] = img_bytes
        return img_bytes
        
    # 3. Post-processing & Save Step
    def step_save_and_process(ctx):
        output_file = OUTPUT_DIR / f"{ctx['filename']}.png"
        ImageProcessor.save_bytes_to_file(ctx["image_bytes"], output_file)
        ctx["file_path"] = output_file
        return output_file
        
    # 4. Watermark Step (Optional)
    def step_watermark(ctx):
        if watermark_text:
            add_text_watermark(ctx["file_path"], watermark_text)
            logger(f"Added watermark '{watermark_text}' to image.")
        return ctx["file_path"]

    engine.add_step("Prompt Enrichment & Style Presets", step_enrich_and_style)
    engine.add_step("Imagen 3 Generation", step_generate)
    engine.add_step("Image Save & Base Process", step_save_and_process)
    
    if watermark_text:
        engine.add_step("Apply Professional Watermark", step_watermark)
        
    result_ctx = engine.execute({})
    return result_ctx.get("file_path")
