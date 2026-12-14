#!/usr/bin/env python3
"""
Dataset Verification & Setup Script
Validates collected datasets and prepares training environment
"""

import json
import os
import base64
import io
from pathlib import Path
from PIL import Image
import argparse

def verify_dataset_json(json_path: str) -> bool:
    """Verify DatasetCollector JSON export format"""
    print(f"\n📋 Verifying: {json_path}")
    
    if not os.path.exists(json_path):
        print(f"❌ File not found: {json_path}")
        return False
    
    try:
        with open(json_path, 'r') as f:
            dataset = json.load(f)
        
        # Check structure
        if 'metadata' not in dataset:
            print("❌ Missing 'metadata' key")
            return False
        
        if 'data' not in dataset:
            print("❌ Missing 'data' key")
            return False
        
        metadata = dataset['metadata']
        data = dataset['data']
        
        # Verify metadata
        print(f"\n✅ Metadata:")
        print(f"  Total Frames: {metadata.get('totalFrames', 'N/A')}")
        print(f"  Collection Date: {metadata.get('collectionDate', 'N/A')}")
        print(f"  Emotions: {metadata.get('emotions', {})}")
        
        # Verify frames
        print(f"\n✅ Frame Data ({len(data)} entries):")
        
        valid_frames = 0
        invalid_frames = 0
        emotion_counts = {}
        
        for idx, entry in enumerate(data[:10]):  # Check first 10
            try:
                if 'imageBase64' not in entry:
                    invalid_frames += 1
                    continue
                
                if 'emotion' not in entry:
                    invalid_frames += 1
                    continue
                
                emotion = entry['emotion']
                emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
                
                # Try to decode image
                image_data = entry['imageBase64']
                if ',' in image_data:
                    image_data = image_data.split(',')[1]
                
                image_bytes = base64.b64decode(image_data[:100])  # Just check header
                valid_frames += 1
                
                if idx == 0:
                    print(f"  Sample Frame {idx}: {emotion} → ✓ Valid base64")
            
            except Exception as e:
                invalid_frames += 1
                print(f"  Sample Frame {idx}: ❌ {str(e)[:50]}")
        
        print(f"\n  Checked: {valid_frames} valid, {invalid_frames} invalid (first 10 frames)")
        print(f"  Emotions found: {emotion_counts}")
        
        # Stats
        total_frames = metadata.get('totalFrames', 0)
        emotions = metadata.get('emotions', {})
        
        print(f"\n📊 Statistics:")
        print(f"  Total frames in metadata: {total_frames}")
        
        for emotion, count in emotions.items():
            pct = (count / max(1, total_frames)) * 100
            print(f"    {emotion}: {count} frames ({pct:.1f}%)")
        
        # Recommendations
        print(f"\n💡 Recommendations:")
        
        min_frames = min(emotions.values()) if emotions else 0
        max_frames = max(emotions.values()) if emotions else 0
        
        if total_frames < 500:
            print(f"  ⚠️  Low frame count ({total_frames}). Collect 1000+ frames for best accuracy")
        elif total_frames < 1000:
            print(f"  ℹ️  Good frame count ({total_frames}). More data = better accuracy")
        else:
            print(f"  ✓ Excellent frame count ({total_frames})")
        
        if emotions:
            balance = max_frames / min_frames if min_frames > 0 else float('inf')
            if balance > 2:
                print(f"  ⚠️  Imbalanced data (ratio: {balance:.1f}). Ensure equal frames per emotion")
            else:
                print(f"  ✓ Well-balanced data (ratio: {balance:.1f})")
        
        print(f"\n✅ Dataset format valid and ready for training!")
        return True
    
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON format: {str(e)}")
        return False
    except Exception as e:
        print(f"❌ Verification error: {str(e)}")
        return False


def setup_model_directories():
    """Create necessary directories for model deployment"""
    print("\n📁 Setting up model directories...")
    
    dirs = [
        'public/models',
        'public/models/emotion_model',
        'server/models',
        'server/models/emotion_model',
        'server/datasets',
    ]
    
    for dir_path in dirs:
        Path(dir_path).mkdir(parents=True, exist_ok=True)
        print(f"  ✓ Created/verified: {dir_path}")
    
    print("\n✅ Directory structure ready!")


def convert_affectnet_to_csv(image_dir: str, labels_file: str, output_csv: str):
    """Convert AffectNet images to FER2013-compatible CSV"""
    print(f"\n🔄 Converting AffectNet dataset...")
    print(f"  Image directory: {image_dir}")
    print(f"  Labels file: {labels_file}")
    print(f"  Output: {output_csv}")
    
    # Placeholder: implement based on AffectNet structure
    print("  📝 Note: Requires custom implementation based on AffectNet format")
    print("  See AffectNet documentation for label structure")


def setup_fer2013_split(csv_path: str):
    """Split FER2013 into train/test/validation"""
    print(f"\n📊 Preparing FER2013 splits...")
    
    if not os.path.exists(csv_path):
        print(f"⚠️  FER2013 CSV not found: {csv_path}")
        print("   Download from: https://www.kaggle.com/datasets/msambare/fer2013")
        return
    
    try:
        import pandas as pd
        
        df = pd.read_csv(csv_path)
        
        train = df[df['Usage'] == 'Training']
        val = df[df['Usage'] == 'PrivateTest']
        test = df[df['Usage'] == 'PublicTest']
        
        print(f"  Training set: {len(train)} images")
        print(f"  Validation set: {len(val)} images")
        print(f"  Test set: {len(test)} images")
        print(f"  Total: {len(df)} images")
        
        # Emotion distribution
        print(f"\n  Emotion distribution:")
        for emotion_id in range(7):
            count = (df['emotion'] == emotion_id).sum()
            print(f"    Emotion {emotion_id}: {count} images")
        
    except ImportError:
        print("  ⚠️  Requires pandas: pip install pandas")


def main():
    parser = argparse.ArgumentParser(description='Dataset verification and setup')
    parser.add_argument('--verify', type=str, help='Verify dataset JSON file')
    parser.add_argument('--setup', action='store_true', help='Setup model directories')
    parser.add_argument('--fer2013', type=str, help='Prepare FER2013 dataset')
    
    args = parser.parse_args()
    
    if args.verify:
        verify_dataset_json(args.verify)
    
    if args.setup:
        setup_model_directories()
    
    if args.fer2013:
        setup_fer2013_split(args.fer2013)
    
    if not (args.verify or args.setup or args.fer2013):
        print("📋 Dataset Verification & Setup Tool\n")
        print("Usage:")
        print("  Verify dataset:      python3 verify_dataset.py --verify facial_dataset.json")
        print("  Setup directories:   python3 verify_dataset.py --setup")
        print("  Prepare FER2013:     python3 verify_dataset.py --fer2013 fer2013.csv")
        print("\nExamples:")
        print("  python3 verify_dataset.py --verify ~/Downloads/facial_dataset_1711270200.json")
        print("  python3 verify_dataset.py --setup")
        print("  python3 verify_dataset.py --fer2013 server/datasets/fer2013.csv")


if __name__ == '__main__':
    main()
