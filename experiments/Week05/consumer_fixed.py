import json
from pathlib import Path
obj=json.loads(Path("valid.json").read_text())
print("battery",obj["umbrella"]["battery"])
