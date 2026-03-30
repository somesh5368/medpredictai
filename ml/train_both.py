import argparse
import subprocess
import sys


def run(cmd: list[str]) -> None:
    print(f"Running: {' '.join(cmd)}")
    proc = subprocess.run(cmd)
    if proc.returncode != 0:
        raise SystemExit(proc.returncode)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train both Heart and Diabetes models.")
    parser.add_argument("--heart-output", default="heart_model.pkl", help="Output path for heart model")
    parser.add_argument("--diabetes-output", default="diabetes_model.pkl", help="Output path for diabetes model")
    parser.add_argument("--heart-dataset-path", default=None, help="Local heart CSV path (optional)")
    parser.add_argument("--diabetes-dataset-path", default=None, help="Local diabetes CSV path (optional)")
    parser.add_argument("--test-size", type=float, default=0.2, help="Test split size (default: 0.2)")
    parser.add_argument("--random-state", type=int, default=42, help="Random seed (default: 42)")
    args = parser.parse_args()

    # Train heart model
    heart_cmd = [
        sys.executable,
        "train_model.py",
        "--output-model",
        args.heart_output,
        "--test-size",
        str(args.test_size),
        "--random-state",
        str(args.random_state),
    ]
    if args.heart_dataset_path:
        heart_cmd += ["--dataset-path", args.heart_dataset_path]

    run(heart_cmd)

    # Train diabetes model
    diabetes_cmd = [
        sys.executable,
        "train_diabetes_model.py",
        "--output-model",
        args.diabetes_output,
        "--test-size",
        str(args.test_size),
        "--random-state",
        str(args.random_state),
    ]
    if args.diabetes_dataset_path:
        diabetes_cmd += ["--dataset-path", args.diabetes_dataset_path]

    run(diabetes_cmd)

    print("All models trained successfully.")


if __name__ == "__main__":
    main()

