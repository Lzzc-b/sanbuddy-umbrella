# 第 2 周 A2 · 误删学习时长筛选函数后的受控恢复

2026-12-23 · AI 在独立本地 Git 实验仓库执行。日志中的提交号属于实验仓库。未改动第 1 周原件。本机路径已替换为 [lab]。

## 验收结果

沿用第 1 周数据 5、9、10、12、14、15、20 分钟。提取 filter_valid 函数前后，最低时长 10 分钟时均保留 5 条，共 71 分钟。

| 阶段 | 预期 | 实测 |
|---|---|---|
| 基线 | 10 分钟计入，9 分钟排除 | 10、12、14、15、20，退出码 0 |
| 仅删除函数定义 | 调用时失败 | NameError，退出码 1 |
| 恢复后 | 输出与基线完全一致 | 逐字比对通过，工作区干净 |

## 为什么能恢复

HEAD 指向已提交的基线。暂存区保存准备提交的快照，本次没有暂存误删，仍与 HEAD 一致。工作区是实际编辑的文件，只有 study.py 缺失函数。先核查未暂存差异和暂存差异，再用 git restore --worktree -- study.py 从暂存区恢复该文件。此操作会覆盖该文件所有未暂存改动，不能在夹有其他改动时直接照做。

## 复现方法

仅将本目录的 study.py 和 minutes.txt 复制到空目录，按下方命令建立独立基线。第二次运行成功后，只删除 filter_valid 定义及其 return 行，保留调用。按余下命令检查并恢复。空输出且退出码为 0 的 diff 表示没有差异。

## 终端实录

```text
$ python -I -S study.py  [exit 0]
最低分钟数 10
原始记录 [5, 9, 10, 12, 14, 15, 20]
有效记录 [10, 12, 14, 15, 20]
有效次数 5 累计分钟 71

$ git init -q -b main  [exit 0]


$ git add study.py minutes.txt  [exit 0]


$ git commit -m test:baseline-study-filter  [exit 0]
[main (root-commit) 63ce657] test:baseline-study-filter
 2 files changed, 14 insertions(+)
 create mode 100644 minutes.txt
 create mode 100644 study.py

$ python -I -S study.py  [exit 0]
最低分钟数 10
原始记录 [5, 9, 10, 12, 14, 15, 20]
有效记录 [10, 12, 14, 15, 20]
有效次数 5 累计分钟 71

$ python -I -S study.py  [exit 1]
Traceback (most recent call last):
  File "[lab]\study.py", line 6, in <module>
    valid = filter_valid(minutes)
            ^^^^^^^^^^^^
NameError: name 'filter_valid' is not defined

$ git status --short  [exit 0]
M study.py

$ git diff -- study.py  [exit 0]
diff --git a/study.py b/study.py
index 7a3bd12..15ec039 100644
--- a/study.py
+++ b/study.py
@@ -3,9 +3,6 @@ from pathlib import Path
 MIN_MINUTES = 10
 data = Path(__file__).with_name("minutes.txt")
 minutes = [int(x) for x in data.read_text().split()]
-def filter_valid(minutes):
-    return [m for m in minutes if m >= MIN_MINUTES]
-
 valid = filter_valid(minutes)
 print("最低分钟数", MIN_MINUTES)
 print("原始记录", minutes)

$ git diff --cached --exit-code  [exit 0]


$ git restore --worktree -- study.py  [exit 0]


$ git diff --exit-code HEAD -- study.py  [exit 0]


$ python -I -S study.py  [exit 0]
最低分钟数 10
原始记录 [5, 9, 10, 12, 14, 15, 20]
有效记录 [10, 12, 14, 15, 20]
有效次数 5 累计分钟 71

$ git status --short  [exit 0]

```
