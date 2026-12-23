from pathlib import Path

MIN_MINUTES = 10
data = Path(__file__).with_name("minutes.txt")
minutes = [int(x) for x in data.read_text().split()]
def filter_valid(minutes):
    return [m for m in minutes if m >= MIN_MINUTES]

valid = filter_valid(minutes)
print("最低分钟数", MIN_MINUTES)
print("原始记录", minutes)
print("有效记录", valid)
print("有效次数", len(valid), "累计分钟", sum(valid))
