"""Run every API test module and print a combined summary.   python3 tests/api/run_all.py [module-substring]"""
import glob, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); only = sys.argv[1] if len(sys.argv) > 1 else ""
bad = []
for f in sorted(glob.glob(os.path.join(here, "test_*.py"))):
    if only not in os.path.basename(f): continue
    print(f"\n===== {os.path.basename(f)} =====", flush=True)
    if subprocess.call([sys.executable, f]) != 0: bad.append(os.path.basename(f))
print("\nMODULES WITH FAILURES:" if bad else "\nALL MODULES PASSED", *bad, sep="\n  ")
sys.exit(1 if bad else 0)
