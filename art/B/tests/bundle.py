"""Verify clean builds, offline scripts and shared components without a browser."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest


class BuildTest(unittest.TestCase):
    def test_clean_build(self):
        root = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp) / "clean copy"
            for folder in ("src", "tools"):
                shutil.copytree(root / folder, project / folder)
            pages = ("index.html", "editor.html")
            for page in pages:
                shutil.copy(root / page, project)
            command = [sys.executable, project / "tools/bundle.py"]
            subprocess.run(command, cwd=tmp, check=True)
            first = {}
            for page in pages:
                output = project / "dev" / page
                first[page] = output.read_bytes()
                text = first[page].decode("utf-8")
                self.assertEqual('data-edit="1"' in text, page == "editor.html")
                ids = re.findall(r' id="([^"]+)"', text)
                self.assertEqual(len(ids), len(set(ids)))
                for name in ("studio", "target", "apply", "view", "preview", "undo", "palette", "destination"):
                    self.assertIn(name, ids)
                for name in ("tear", "event", "export-roof", "roof-transfer", "next"):
                    self.assertNotIn(name, ids)
                self.assertNotIn("KeyF", text)
                self.assertNotIn("KeyN", text)
                self.assertNotIn("refineAfter", text)
                self.assertNotIn("makeRift", text)
                self.assertNotIn('rel="stylesheet"', text)
                self.assertNotRegex(text, r"<script[^>]*\bsrc=")
                for name in ("geometry", "objects", "landscape", "houses", "renderer"):
                    self.assertIn(f'{name}-module', ids)
                for source in (project / "src").rglob("*"):
                    if source.suffix in (".js", ".css"):
                        self.assertEqual(text.count(source.read_text(encoding="utf-8")), 1, source)
            subprocess.run(command, cwd=project, check=True)
            for page in pages:
                self.assertEqual(first[page], (project / "dev" / page).read_bytes())


if __name__ == "__main__":
    unittest.main()
