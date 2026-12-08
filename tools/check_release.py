"""Check every RC4 runtime file against its verified SHA-256."""
from pathlib import Path
import hashlib, json
root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "release-manifest.json").read_text(encoding="utf-8"))
assert isinstance(manifest["version"], str) and manifest["version"].startswith("v")
assert manifest["status"] in {"unapproved-release-candidate", "approved-release"}
hashes = manifest["sha256"]
assert len(hashes) == 18
for path, digest in hashes.items():
    file = root / path
    assert file.is_file() and file.resolve().is_relative_to(root)
    assert hashlib.sha256(file.read_bytes()).hexdigest() == digest, path
print("PASS: all 18 runtime files match release manifest. Not deployment approval.")
