#!/usr/bin/env python3
"""
ML Model Training Setup & Orchestration Script
Handles dependencies, data download, and model training
"""

import os
import sys
import subprocess
from pathlib import Path
import json
from datetime import datetime

# ANSI color codes
class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_header(text):
    print(f"\n{Colors.HEADER}{Colors.BOLD}{'='*60}")
    print(f"  {text}")
    print(f"{'='*60}{Colors.ENDC}\n")

def print_step(step_num, total, text):
    print(f"{Colors.BOLD}[{step_num}/{total}] {text}{Colors.ENDC}")

def print_success(text):
    print(f"{Colors.OKGREEN}✅ {text}{Colors.ENDC}")

def print_error(text):
    print(f"{Colors.FAIL}❌ {text}{Colors.ENDC}")

def print_info(text):
    print(f"{Colors.OKCYAN}ℹ️  {text}{Colors.ENDC}")

def print_warning(text):
    print(f"{Colors.WARNING}⚠️  {text}{Colors.ENDC}")

def run_command(cmd, description="", capture_output=False):
    """Run a shell command and handle errors"""
    if description:
        print(f"  ⏳ {description}...")
    
    try:
        if capture_output:
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            if result.returncode != 0:
                print_error(f"Command failed: {cmd}")
                print(result.stderr)
                return None
            return result.stdout
        else:
            result = subprocess.run(cmd, shell=True)
            return result.returncode == 0
    except Exception as e:
        print_error(f"Error running command: {e}")
        return False if not capture_output else None

def check_python():
    """Verify Python 3.8+ is available"""
    try:
        result = subprocess.run(["python", "--version"], capture_output=True, text=True)
        version_str = result.stdout + result.stderr
        print_info(f"Found: {version_str.strip()}")
        return True
    except:
        print_error("Python not found in PATH")
        return False

def install_dependencies():
    """Install Python ML dependencies"""
    print_header("Step 1: Installing Dependencies")
    
    req_file = "ml/requirements.txt"
    if not Path(req_file).exists():
        print_error(f"Requirements file not found: {req_file}")
        return False
    
    print_info(f"Installing from {req_file}...")
    
    success = run_command(
        f"pip install -r {req_file}",
        description="Installing ML packages (numpy, scikit-learn, tensorflow, etc.)",
        capture_output=False
    )
    
    if success:
        print_success("All dependencies installed successfully!")
        return True
    else:
        print_error("Failed to install dependencies")
        print_info("Try: pip install -r server/ml/requirements.txt")
        return False

def setup_kaggle():
    """Ensure Kaggle API is configured"""
    print_header("Step 2: Verifying Kaggle Setup")
    
    kaggle_config = Path.home() / ".kaggle" / "kaggle.json"
    
    if kaggle_config.exists():
        print_success("Kaggle API credentials found!")
        return True
    else:
        print_error("Kaggle API credentials not configured")
        print("\n" + Colors.BOLD + "Setup Instructions:" + Colors.ENDC)
        print("  1. Go to https://www.kaggle.com/settings/account")
        print("  2. Click 'Create New API Token'")
        print("  3. This downloads kaggle.json")
        print(f"  4. Place it in: {kaggle_config}")
        print("  5. Run: chmod 600 ~/.kaggle/kaggle.json (Unix/Mac)")
        print("\nThen run this script again.")
        return False

def download_datasets():
    """Download Kaggle datasets"""
    print_header("Step 3: Downloading Datasets")
    
    script = "download_datasets.py"
    if not Path(script).exists():
        print_warning(f"Download script not found: {script}")
        print_info("Run manually: python {script}")
        return True  # Don't block, user can do manually
    
    print_info("Starting Kaggle dataset download...")
    print_info("This may take 10-30 minutes depending on internet speed\n")
    
    success = run_command(f"python {script}")
    
    if success:
        print_success("Dataset download completed!")
        return True
    else:
        print_error("Dataset download encountered issues")
        print_info("You can retry later with: python server/ml/download_datasets.py")
        return False

def train_models():
    """Train ML models"""
    print_header("Step 4: Training ML Models")
    
    script = "train.py"
    if not Path(script).exists():
        print_error(f"Training script not found: {script}")
        return False
    
    print_info("Starting model training...")
    print_info("This may take 5-15 minutes depending on dataset size\n")
    
    success = run_command(f"python {script}")
    
    if success:
        print_success("Model training completed!")
        
        # Check if models were saved
        models_dir = Path("server/ml/models/trained_models")
        if models_dir.exists():
            model_files = list(models_dir.glob("*.pkl"))
            if model_files:
                print_success(f"Models saved: {len(model_files)} files")
                for f in model_files:
                    print(f"  • {f.name}")
        return True
    else:
        print_error("Model training failed")
        print_info("Check error messages above for details")
        print_info("You can retry with: python server/ml/train.py")
        return False

def verify_models():
    """Verify trained models exist"""
    print_header("Step 5: Verifying Models")
    
    required_models = [
        "focus_score_model.pkl",
        "stress_level_model.pkl",
        "fatigue_level_model.pkl",
        "preprocessor.pkl"
    ]
    
    models_dir = Path("models/trained_models")
    
    if not models_dir.exists():
        print_error("Models directory not found")
        return False
    
    found_models = []
    for model_file in required_models:
        model_path = models_dir / model_file
        if model_path.exists():
            size_mb = model_path.stat().st_size / (1024 * 1024)
            print_success(f"Found: {model_file} ({size_mb:.1f} MB)")
            found_models.append(model_file)
        else:
            print_error(f"Missing: {model_file}")
    
    if len(found_models) == len(required_models):
        print_success("All required models present!")
        return True
    else:
        print_warning(f"Only {len(found_models)}/{len(required_models)} models found")
        return False

def show_results():
    """Display training results"""
    print_header("Training Results")
    
    results_file = Path("models/trained_models/training_results.json")
    
    if not results_file.exists():
        print_info("No training results file found")
        return
    
    try:
        with open(results_file) as f:
            results = json.load(f)
        
        print(f"{Colors.BOLD}Model Performance:{Colors.ENDC}\n")
        
        for model_name, metrics in results.items():
            if model_name == "timestamp":
                continue
            
            print(f"{Colors.OKCYAN}{model_name}{Colors.ENDC}")
            
            train_metrics = metrics.get("train", {})
            test_metrics = metrics.get("test", {})
            goal = metrics.get("goal", {})
            status = metrics.get("status", "unknown")
            status_icon = "✅" if status == "PASSED" else "⚠️"
            
            print(f"  {status_icon} Status: {status}")
            
            if train_metrics:
                print(f"  Train: MAE {train_metrics.get('mae', 'N/A'):.2f}, RMSE {train_metrics.get('rmse', 'N/A'):.2f}")
            
            if test_metrics:
                print(f"  Test:  MAE {test_metrics.get('mae', 'N/A'):.2f}, RMSE {test_metrics.get('rmse', 'N/A'):.2f}")
            
            if goal:
                print(f"  Goal:  MAE ≤ {goal.get('mae', 'N/A')}, RMSE ≤ {goal.get('rmse', 'N/A')}")
            
            print()
    
    except Exception as e:
        print_error(f"Failed to read results: {e}")

def main():
    print(f"{Colors.BOLD}{Colors.HEADER}")
    print("╔════════════════════════════════════════════════════════╗")
    print("║           🤖 ML TRAINING SETUP & ORCHESTRATION          ║")
    print("║                  NeuroSync AI Pipeline                  ║")
    print("╚════════════════════════════════════════════════════════╝")
    print(Colors.ENDC)
    
    print_info("This script will:")
    print("  1. Install Python ML dependencies")
    print("  2. Verify Kaggle API configuration")
    print("  3. Download datasets (requires internet)")
    print("  4. Train ML models")
    print("  5. Verify trained models\n")
    
    # Change to ml directory
    os.chdir("server")
    
    steps = [
        ("dependencies", install_dependencies),
        ("kaggle", setup_kaggle),
        ("datasets", download_datasets),
        ("training", train_models),
        ("verification", verify_models),
    ]
    
    completed = []
    failed_steps = []
    
    for i, (step_name, step_func) in enumerate(steps, 1):
        try:
            if step_func():
                completed.append(step_name)
            else:
                failed_steps.append(step_name)
                if step_name in ["dependencies", "kaggle"]:  # Critical steps
                    print_error(f"Cannot continue without {step_name} setup")
                    break
        except KeyboardInterrupt:
            print(f"\n{Colors.WARNING}Setup interrupted by user{Colors.ENDC}")
            break
        except Exception as e:
            print_error(f"Unexpected error in {step_name}: {e}")
            failed_steps.append(step_name)
    
    # Final summary
    print_header("Setup Summary")
    
    print(f"{Colors.BOLD}Completed:{Colors.ENDC}")
    for step in completed:
        print(f"  ✅ {step}")
    
    if failed_steps:
        print(f"\n{Colors.BOLD}Failed:{Colors.ENDC}")
        for step in failed_steps:
            print(f"  ❌ {step}")
    
    # Show results if models trained
    if "training" in completed:
        show_results()
    
    # Next steps
    print_header("Next Steps")
    
    if "training" in completed and "verification" in completed:
        print_success("✨ ML Setup Complete!")
        print("\nYour models are ready to use. The backend will automatically load and use them.")
        print("\nStart the backend with:")
        print(f"  {Colors.BOLD}npm run dev{Colors.ENDC}")
        print("\nThe backend will:")
        print("  • Load trained ML models")
        print("  • Provide accurate cognitive predictions")
        print("  • Return focus/stress/fatigue/energy scores")
    else:
        print_warning("Setup incomplete. Manual steps needed:")
        if "dependencies" not in completed:
            print(f"  1. Install dependencies: {Colors.BOLD}pip install -r ml/requirements.txt{Colors.ENDC}")
        if "kaggle" not in completed:
            print(f"  2. Configure Kaggle API (see instructions above)")
        if "datasets" not in completed:
            print(f"  3. Download datasets: {Colors.BOLD}python ml/download_datasets.py{Colors.ENDC}")
        if "training" not in completed:
            print(f"  4. Train models: {Colors.BOLD}python ml/train.py{Colors.ENDC}")
    
    print()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print(f"\n{Colors.WARNING}Setup cancelled by user{Colors.ENDC}")
        sys.exit(0)
    except Exception as e:
        print_error(f"Unexpected error: {e}")
        sys.exit(1)
