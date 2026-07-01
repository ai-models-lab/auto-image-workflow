from pathlib import Path
from typing import List
from config.settings import OUTPUT_DIR, DEFAULT_ASPECT_RATIO
from config.styles import STYLE_PRESETS
from core.generator import GeminiImageGenerator
from core.processor import ImageProcessor
from core.workflow import AutomationWorkflowEngine
from utils.helpers import logger, sanitize_filename

def run_batch_workflow(prompt_list_file: Path, style_key: str = "none", aspect_ratio: str = DEFAULT_ASPECT_RATIO) -> List[Path]:
    """Reads a file containing multiple prompts, and triggers batch generation workflows."""
    
    if not prompt_list_file.exists():
        logger(f"Prompt input file {prompt_list_file} does not exist!", "ERROR")
        return []
        
    # Read non-empty lines
    with open(prompt_list_file, "r", encoding="utf-8") as f:
        prompts = [line.strip() for line in f if line.strip() and not line.startswith("#")]
        
    logger(f"Loaded {len(prompts)} prompts from batch file. Running batch automation...")
    
    generated_files = []
    for i, p in enumerate(prompts):
        logger(f"Processing Batch Item {i+1}/{len(prompts)}: '{p[:40]}...'")
        
        # We can construct a workflow for each item
        engine = AutomationWorkflowEngine()
        
        # 1. Apply style & enrich
        def make_step_prep(prompt_item):
            return lambda ctx: {
                "prompt": prompt_item + STYLE_PRESETS.get(style_key, STYLE_PRESETS["none"])["prompt_suffix"],
                "index": i + 1
            }
            
        def make_step_gen(prompt_item):
            def run_gen(ctx):
                generator = GeminiImageGenerator()
                enriched = generator.enrich_prompt(prompt_item)
                img_bytes = generator.generate_image(enriched, aspect_ratio=aspect_ratio)
                ctx["img_bytes"] = img_bytes
                return img_bytes
            return run_gen
            
        def make_step_save(prompt_item):
            def run_save(ctx):
                filename = f"batch_{i+1}_{sanitize_filename(prompt_item[:15])}.png"
                output_file = OUTPUT_DIR / filename
                ImageProcessor.save_bytes_to_file(ctx["img_bytes"], output_file)
                generated_files.append(output_file)
                return output_file
            return run_save

        engine.add_step(f"Prep prompt", make_step_prep(p))
        engine.add_step(f"Generate batch item {i+1}", make_step_gen(p))
        engine.add_step(f"Save item {i+1}", make_step_save(p))
        
        try:
            engine.execute({})
        except Exception as e:
            logger(f"Failed to generate batch item {i+1}: {e}", "ERROR")
            
    logger(f"Batch execution complete. Generated {len(generated_files)} images.", "SUCCESS")
    return generated_files
