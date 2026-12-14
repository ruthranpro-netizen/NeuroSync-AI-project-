#!/usr/bin/env python3
"""
🤖 Kaggle Dataset Download Script
Automatically downloads and organizes datasets for ML training
"""

import os
import sys
import subprocess
import json
from pathlib import Path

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
    UNDERLINE = '\033[4m'

def print_header(text):
    print(f"\n{Colors.HEADER}{Colors.BOLD}{'='*60}")
    print(f"  {text}")
    print(f"{'='*60}{Colors.ENDC}\n")

def print_success(text):
    print(f"{Colors.OKGREEN}✅ {text}{Colors.ENDC}")

def print_error(text):
    print(f"{Colors.FAIL}❌ {text}{Colors.ENDC}")

def print_info(text):
    print(f"{Colors.OKCYAN}ℹ️  {text}{Colors.ENDC}")

def print_warning(text):
    print(f"{Colors.WARNING}⚠️  {text}{Colors.ENDC}")

# Datasets to download
DATASETS = [
    {
        "name": "Facial Expression Recognition 2013",
        "kaggle_id": "kazauwa/facial-expression-recognition-2013",
        "local_dir": "data/facial_emotions",
        "modality": "facial",
        "description": "Facial emotion recognition (angry, happy, neutral, sad, surprised, etc.)"
    },
    {
        "name": "Toronto Emotional Speech Set (TESS)",
        "kaggle_id": "ejlok1/toronto-emotional-speech-set-tess",
        "local_dir": "data/speech_emotions",
        "modality": "audio",
        "description": "Speech emotion recognition (calm, happy, sad, angry, fearful, disgusted, surprised)"
    },
    {
        "name": "Keystroke Dynamics Dataset",
        "kaggle_id": "KeepItDatsy/typing-speed-dataset",
        "local_dir": "data/keystroke",
        "modality": "keyboard",
        "description": "Typing patterns and keystroke dynamics"
    },
    {
        "name": "Yawn Detection Dataset",
        "kaggle_id": "serenaraju/yawn-detection-dataset",
        "local_dir": "data/drowsiness",
        "modality": "facial",
        "description": "Facial evidence of fatigue and drowsiness"
    },
    {
        "name": "Health & Diet Dataset",
        "kaggle_id": "wharton/health-and-diet-dataset",
        "local_dir": "data/physiological",
        "modality": "physiological",
        "description": "Stress indicators, sleep data, and health metrics"
    }
]

def check_kaggle_setup():
    """Verify Kaggle API is configured"""
    print_header("Checking Kaggle Setup")
    
    kaggle_config = Path.home() / ".kaggle" / "kaggle.json"
    
    if not kaggle_config.exists():
        print_error(f"Kaggle API credentials not found!")
        print_info(f"Expected location: {kaggle_config}")
        print("\nTo set up Kaggle API:")
        print("  1. Go to https://www.kaggle.com/settings/account")
        print("  2. Click 'Create New API Token'")
        print("  3. This downloads kaggle.json")
        print(f"  4. Move it to: {kaggle_config}")
        print("  5. Run: chmod 600 ~/.kaggle/kaggle.json (on Unix/Mac)")
        print("\nThen run this script again.")
        return False
    
    print_success("Kaggle API credentials found!")
    
    # Check if kaggle CLI is installed
    try:
        subprocess.run(["kaggle", "--version"], capture_output=True, check=True)
        print_success("Kaggle CLI is installed")
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        print_error("Kaggle CLI not installed")
        print_info("Install with: pip install kaggle")
        return False

def create_directories():
    """Create local directories for datasets"""
    print_header("Creating Directory Structure")
    
    for dataset in DATASETS:
        dir_path = Path(dataset["local_dir"])
        try:
            dir_path.mkdir(parents=True, exist_ok=True)
            print_success(f"Created: {dataset['local_dir']}")
        except Exception as e:
            print_error(f"Failed to create {dataset['local_dir']}: {e}")
            return False
    
    return True

def download_dataset(dataset, index, total):
    """Download a single dataset from Kaggle"""
    dataset_name = dataset["name"]
    kaggle_id = dataset["kaggle_id"]
    local_dir = dataset["local_dir"]
    modality = dataset["modality"]
    
    print_header(f"Dataset {index}/{total}: {dataset_name}")
    print_info(f"Modality: {modality}")
    print_info(f"Description: {dataset['description']}")
    print_info(f"Kaggle ID: {kaggle_id}")
    print_info(f"Download to: {local_dir}")
    
    try:
        print("\n⏳ Downloading...")
        result = subprocess.run(
            ["kaggle", "datasets", "download", "-d", kaggle_id, "-p", local_dir],
            capture_output=True,
            text=True,
            timeout=600  # 10 minute timeout
        )
        
        if result.returncode != 0:
            if "already exists" in result.stderr or "already exists" in result.stdout:
                print_warning(f"Dataset already exists locally")
                return True
            else:
                print_error(f"Download failed: {result.stderr}")
                return False
        
        # Count downloaded files
        zip_files = list(Path(local_dir).glob("*.zip"))
        if zip_files:
            print_success(f"Downloaded {len(zip_files)} file(s)")
            print_info("Files will be extracted during preprocessing")
            return True
        else:
            print_warning("No zip files found - dataset may already be uncompressed")
            return True
            
    except subprocess.TimeoutExpired:
        print_error("Download timed out (>10 minutes)")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {e}")
        return False

def download_all_datasets():
    """Download all datasets"""
    print_header("Downloading Kaggle Datasets")
    print_info(f"Total datasets: {len(DATASETS)}")
    
    results = {
        "total": len(DATASETS),
        "successful": 0,
        "failed": 0,
        "datasets": []
    }
    
    for i, dataset in enumerate(DATASETS, 1):
        dataset_name = dataset["name"]
        print(f"\n{Colors.BOLD}[{i}/{len(DATASETS)}] {dataset_name}{Colors.ENDC}")
        
        success = download_dataset(dataset, i, len(DATASETS))
        
        results["datasets"].append({
            "name": dataset_name,
            "status": "success" if success else "failed",
            "local_dir": dataset["local_dir"]
        })
        
        if success:
            results["successful"] += 1
        else:
            results["failed"] += 1
    
    return results

def save_download_log(results):
    """Save download results to JSON"""
    log_file = Path("download_log.json")
    try:
        with open(log_file, "w") as f:
            json.dump(results, f, indent=2)
        print_success(f"Download log saved to: {log_file}")
    except Exception as e:
        print_error(f"Failed to save log: {e}")

def main():
    print(f"{Colors.BOLD}{Colors.HEADER}")
    print("╔════════════════════════════════════════════════════════╗")
    print("║  🤖 Kaggle Dataset Download for NeuroSync ML Pipeline  ║")
    print("╚════════════════════════════════════════════════════════╝")
    print(Colors.ENDC)
    
    # Check Kaggle setup
    if not check_kaggle_setup():
        print(f"\n{Colors.BOLD}Setup required before downloading.{Colors.ENDC}")
        sys.exit(1)
    
    # Create directories
    if not create_directories():
        print_error("Failed to create directories")
        sys.exit(1)
    
    # Download datasets
    results = download_all_datasets()
    
    # Summary
    print_header("Download Summary")
    print_success(f"{results['successful']}/{results['total']} datasets downloaded successfully")
    
    if results["failed"] > 0:
        print_warning(f"{results['failed']} dataset(s) failed to download")
        print_info("You can retry failed downloads by running this script again")
    
    # Save log
    save_download_log(results)
    
    # Next steps
    print_header("Next Steps")
    print("1. The datasets have been downloaded to:")
    for dataset in DATASETS:
        print(f"   • {dataset['local_dir']}")
    
    print("\n2. Training will automatically extract and preprocess the data")
    print("\n3. Start training with:")
    print(f"   {Colors.BOLD}python train.py{Colors.ENDC}")
    
    print("\n4. View training results:")
    print(f"   {Colors.BOLD}cat models/trained_models/training_results.json{Colors.ENDC}")
    
    print(f"\n{Colors.OKGREEN}{Colors.BOLD}✨ Ready to train ML models!{Colors.ENDC}\n")

if __name__ == "__main__":
    main()
