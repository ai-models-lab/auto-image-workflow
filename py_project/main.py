import argparse
import sys
from pathlib import Path
from config.settings import DEFAULT_ASPECT_RATIO
from config.styles import STYLE_PRESETS
from workflows.basic_flow import run_single_image_workflow
from workflows.batch_flow import run_batch_workflow
from utils.helpers import logger, check_env_setup

def main():
    parser = argparse.ArgumentParser(description="Python Automated Text-to-Image Workflow System")
    parser.add_argument("--mode", type=str, default="single", choices=["single", "batch"], help="Execution mode: 'single' or 'batch'")
    parser.add_argument("--prompt", type=str, help="Base prompt for 'single' mode generation")
    parser.add_argument("--style", type=str, default="none", choices=list(STYLE_PRESETS.keys()), help="Style modifier preset key")
    parser.add_argument("--watermark", type=str, default=None, help="Watermark text to add to the bottom-right corner")
    parser.add_argument("--aspect_ratio", type=str, default=DEFAULT_ASPECT_RATIO, help="Aspect ratio for image generation")
    parser.add_argument("--input", type=str, default="data/batch_prompts.txt", help="Input file containing prompt list for 'batch' mode")

    args = parser.parse_args()

    # Environment check
    if not check_env_setup():
        logger("WARNING: GEMINI_API_KEY environment variable is not found. Please verify your settings.", "WARN")

    if args.mode == "single":
        if not args.prompt:
            logger("Error: --prompt is required when running in 'single' mode.", "ERROR")
            parser.print_help()
            sys.exit(1)
            
        logger(f"Triggering Single-Image Automation for: '{args.prompt}'")
        try:
            output_file = run_single_image_workflow(
                prompt=args.prompt,
                style_key=args.style,
                watermark_text=args.watermark,
                aspect_ratio=args.aspect_ratio
            )
            logger(f"Single image automated run succeeded! Output saved at: {output_file}", "SUCCESS")
        except Exception as e:
            logger(f"Automation run failed: {e}", "ERROR")
            sys.exit(1)

    elif args.mode == "batch":
        input_path = Path(args.input)
        logger(f"Triggering Batch Automation Workflow reading from: '{input_path}'")
        try:
            outputs = run_batch_workflow(
                prompt_list_file=input_path,
                style_key=args.style,
                aspect_ratio=args.aspect_ratio
            )
            logger(f"Batch automated run completed! Successfully generated {len(outputs)} images in 'output/' directory.", "SUCCESS")
        except Exception as e:
            logger(f"Batch run failed: {e}", "ERROR")
            sys.exit(1)

if __name__ == "__main__":
    main()
