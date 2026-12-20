import type { SnippetMap } from "@/types/content";

const snippets: SnippetMap = {
  "c6-pip-install": {
    lang: "sh",
    file: "终端",
    code: `python -m pip install deepseek-harness-sdk
export DEEPSEEK_API_KEY=sk-your-key-here`,
  },
  "c6-sdk-usage": {
    lang: "python",
    file: "Python",
    code: `from pathlib import Path

from deepseek_harness import DeepSeekHarness

workspace = Path("/absolute/path/to/disposable-workspace").resolve()
dsh_home = Path("/absolute/path/to/example-dsh-home").resolve()

with DeepSeekHarness(
    provider="deepseek-official",
    model="deepseek-v4-flash",
    max_tokens=49_152,
    cwd=str(workspace),
    dsh_home=str(dsh_home),
    profile="sdk-minimal",
) as harness:
    result = harness.run(
        "Inspect the repository and fix the failing tests.",
        session_id="example-001",
    )

print(result.final_response)`,
  },
};

export default snippets;
