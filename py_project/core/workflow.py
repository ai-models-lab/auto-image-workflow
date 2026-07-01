import time
from pathlib import Path
from typing import Dict, Any, List
from utils.helpers import logger

class WorkflowStep:
    """Represents a single step in the image generation automation pipeline."""
    def __init__(self, name: str, action_fn):
        self.name = name
        self.action_fn = action_fn
        self.status = "PENDING"  # PENDING, RUNNING, COMPLETED, FAILED
        self.duration = 0.0

    def run(self, context: Dict[str, Any]) -> Any:
        start_time = time.time()
        self.status = "RUNNING"
        logger(f"--- Starting Step: {self.name} ---")
        try:
            result = self.action_fn(context)
            self.status = "COMPLETED"
            self.duration = time.time() - start_time
            logger(f"--- Completed Step: {self.name} ({self.duration:.2f}s) ---", "SUCCESS")
            return result
        except Exception as e:
            self.status = "FAILED"
            self.duration = time.time() - start_time
            logger(f"--- Step Failed: {self.name} ({e}) ---", "ERROR")
            raise e


class AutomationWorkflowEngine:
    """Workflow runner that queues and executes multiple image automation tasks."""
    def __init__(self):
        self.steps: List[WorkflowStep] = []
        self.context: Dict[str, Any] = {}

    def add_step(self, name: str, action_fn):
        self.steps.append(WorkflowStep(name, action_fn))

    def execute(self, initial_context: Dict[str, Any]) -> Dict[str, Any]:
        self.context = initial_context
        self.context["logs"] = []
        
        logger("Starting workflow automation execution engine...")
        for step in self.steps:
            try:
                # Store step runtime states in context
                step.run(self.context)
            except Exception as e:
                logger(f"Workflow execution halted at step '{step.name}' due to error.", "ERROR")
                break
                
        logger("Workflow execution complete.")
        return self.context
