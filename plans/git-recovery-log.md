# Git 受控恢复实操记录（A2 作业证据）

> 本文档记录 `git restore`（未提交误改还原）和 `git revert`（已提交误改撤销）的完整操作过程，作为 A2 作业「受控安全恢复」评分指标的证据。

---

## 一、git restore：未提交误改的工作区还原

### 1.1 场景

在 `README.md` 末尾意外追加了一行无用内容，尚未 `git add` 或 `git commit`，需要丢弃这个修改。

### 1.2 操作步骤

**步骤 1：故意修改文件**

在 `README.md` 末尾追加一行：

```
<!-- test restore: 这是一行故意添加的废话，用于演示 git restore -->
```

**步骤 2：执行 `git diff` 查看变化**

```diff
diff --git a/README.md b/README.md
index f7a0ac8..2e5dd4a 100644
--- a/README.md
+++ b/README.md
@@ -155,3 +155,5 @@
 ---

 **☂️ 伞伴 SanBuddy** — 好伞优先 · 服务按需 · 备用电池
+
+<!-- test restore: 这是一行故意添加的废话，用于演示 git restore -->
```

> ✅ diff 清晰显示：仅在文件末尾新增了 2 行（1 空行 + 1 注释行），无其他意外改动。

**步骤 3：执行 `git status` 确认状态**

```
 M README.md
```

> ✅ 状态明确：`README.md` 有未暂存的修改，工作区没有其他脏文件。

**步骤 4：执行 `git restore README.md`**

```bash
git restore README.md
```

无任何输出（正常，表示成功）。

**步骤 5：验证还原结果**

```bash
$ git diff README.md
（无输出）

$ git status --short
（无输出，working tree clean）
```

> ✅ `git diff` 无输出 = 文件内容与最后一次提交完全一致。  
> ✅ `git status` 显示工作区干净。  
> ✅ README.md 末尾恢复为 `**☂️ 伞伴 SanBuddy** — 好伞优先 · 服务按需 · 备用电池`，测试行已消失。

### 1.3 小结

| 项目 | 结果 |
|------|------|
| 修改是否被丢弃 | ✅ 是，文件恢复到提交时的状态 |
| 是否影响其他文件 | ✅ 否，仅还原了指定文件 |
| 是否影响提交历史 | ✅ 否，`git log` 无任何变化 |
| 适用场景 | 工作区有未暂存/未提交的误改，想一键丢弃 |

---

## 二、git revert：已提交误改的安全撤销

### 2.1 场景

已经 `git commit` 并 `git push` 了一个错误的提交，需要撤销它的效果，但**不能改写历史**（禁止 `push --force`）。

### 2.2 操作步骤

**步骤 6：做一个故意的小提交**

在 `README.md` 末尾追加一行并提交：

```bash
echo "<!-- revert test: 这行将被 git revert 撤销 -->" >> README.md
git add README.md
git commit -m "test: 临时测试行，用于演示 git revert 安全恢复"
git push origin main
```

提交后的 `git log`：

```
db322ad test: 临时测试行，用于演示 git revert 安全恢复
5eab35c docs: 补充无损交接验收记录
```

> ⚠️ 此时 `db322ad` 是一个不应该存在的提交（模拟误提交），且已推送到远程。

**步骤 7：执行 `git revert HEAD --no-edit`**

```bash
git revert HEAD --no-edit
git push origin main
```

输出：

```
[main 2795547] Revert "test: 临时测试行，用于演示 git revert 安全恢复"
 Date: Sun Dec 20 20:58:54 2026 +0800
 1 file changed, 2 deletions(-)
```

revert 自动生成了一个新的提交 `2795547`，其内容是**反向应用** `db322ad` 的改动。

**步骤 8：验证 revert 结果**

`git log --oneline -5`：

```
2795547 Revert "test: 临时测试行，用于演示 git revert 安全恢复"
db322ad test: 临时测试行，用于演示 git revert 安全恢复
5eab35c docs: 补充无损交接验收记录
4d48d8a docs: 目录树补上 Schema 与过程文档
b7522a9 docs: 添加原型字段 Schema
```

> ✅ 三条提交都在历史中：原始提交 `db322ad` **没有被删除**，而是新增了一条反向提交 `2795547`。

revert 提交的 diff：

```diff
commit 2795547f6f6e7bad979c6c97fdaa1a9e879d57bc
Author: Lzzc-b <L0022700@163.com>
Date:   Sun Dec 20 20:58:54 2026 +0800

    Revert "test: 临时测试行，用于演示 git revert 安全恢复"

    This reverts commit db322ad8a346a4fb5c76ac9284c793b646863a7d.

diff --git a/README.md b/README.md
index cbe57d9..f7a0ac8 100644
--- a/README.md
+++ b/README.md
@@ -155,5 +155,3 @@
 ---

 **☂️ 伞伴 SanBuddy** — 好伞优先 · 服务按需 · 备用电池
-
-<!-- revert test: 这行将被 git revert 撤销 -->
```

> ✅ diff 显示：revert 提交**删除了** `db322ad` 添加的那两行，效果等同于「那个提交从未发生过」。  
> ✅ 但历史记录完整保留：可以看到「做了什么 → 为什么撤销」的完整脉络。

**步骤 9：确认工作区状态**

```bash
$ git diff HEAD
（无输出）

$ git status --short
（无输出，working tree clean）
```

README.md 最后 3 行：

```
---

**☂️ 伞伴 SanBuddy** — 好伞优先 · 服务按需 · 备用电池
```

> ✅ 测试行已消失，文件内容与基线提交 `5eab35c` 时一致。

### 2.3 小结

| 项目 | 结果 |
|------|------|
| 误提交的效果是否被撤销 | ✅ 是，README.md 恢复到修改前的状态 |
| 原始提交是否从历史中删除 | ✅ 否，`db322ad` 仍在 `git log` 中 |
| 是否使用了 `push --force` | ✅ 否，全程只用 `git revert` |
| 是否产生新的提交 | ✅ 是，`2795547` 是一条 Revert 提交 |
| 适用场景 | 已提交（甚至已推送）的错误改动，需要安全撤销且保留历史 |

---

## 三、diff 自审记录

### 3.1 对基线提交的自审

对提交 `5eab35c`（docs: 补充无损交接验收记录）执行 `git show --stat`：

```
commit 5eab35cb42c6285dfd27ec46f5bdc1c49b43d45a
 2 files changed, 10 insertions(+), 1 deletion(-)
 plans/implementation-guide.md | modified (+1/-1)
 plans/peer-trial-notes.md     | modified (+9/-0)
```

**自审检查项：**

| 检查项 | 结果 |
|--------|------|
| 是否包含密钥/密码/Cookie | ✅ 无 — 全部为 Markdown 文本 |
| 是否有未脱敏的个人信息 | ✅ 无 — 同伴信息已脱敏 |
| 改动是否与 commit message 一致 | ✅ 是 — message 说「补充无损交接验收记录」，diff 确实添加了验收表格 |
| 是否一次只做一类事 | ✅ 是 — 两个文件都围绕「无损交接验收」 |
| 是否有无关文件被意外包含 | ✅ 无 — 仅涉及 2 个 plans/ 下的文档 |

### 3.2 对 Schema 提交的自审

对提交 `b7522a9`（docs: 添加原型字段 Schema）执行审查：

```
commit b7522a91cd4985864ecf93e83a6254a16a7f9dac
 4 files changed, 85 insertions(+)
 AGENTS.md                      | modified (+3/-0)
 README.md                      | modified (+1/-0)
 plans/implementation-guide.md  | modified (+2/-0)
 prototype/schema.json          | added    (+79/-0)
```

**自审检查项：**

| 检查项 | 结果 |
|--------|------|
| Schema 语法是否合法 | ✅ 符合 JSON Schema draft 2020-12 |
| 禁止字段是否明确声明 | ✅ description 写明「禁止自创 realtimeKm、gpsLive」 |
| `lastSeen` 语义约束 | ✅ 写明「断连时的手机位置文案；不是伞的实时 GPS」 |
| 四个文件是否围绕同一主题 | ✅ 全部围绕「添加 Schema 并在各处引用」 |
| 新增文件体积 | ✅ 79 行 JSON，约 2.7KB |

### 3.3 对双方案分支提交的自审

对提交 `ab989b9`（feat: trial A 防丢提醒用页内横幅）执行审查：

```
commit ab989b93f8d5c3504da5c80ce8b8c86bc6dad902
 1 file changed, 3 insertions(+), 2 deletions(-)
 prototype/sanbuddy-prototype-v4.html | modified (+3/-2)
```

**自审检查项：**

| 检查项 | 结果 |
|--------|------|
| 改动范围是否可控 | ✅ 仅 1 个文件 3 行改动 |
| 是否添加边界声明文案 | ✅ 新增「这是断连时的手机侧推断，不是伞的实时定位」 |
| 是否有 trial 标记 | ✅ `data-trial="alert-banner"` 属性 |
| 是否在正确的分支上 | ✅ 此提交在 `trial/alert-banner` 分支 |

### 3.4 早期提交规范反思

在提交历史中，存在以下不规范提交：

| 提交 | message | 问题 |
|------|---------|------|
| `b9c33193` | `修改方案` | 无 conventional commits 前缀，描述模糊 |
| `f3d6e67a` | `修改V3交互原型模型，提交V4最终可交互模型` | 无前缀，一次提交做了两件事 |

**反思：** 这两条提交属于项目初期（2026-11-17）尚未建立提交规范时的遗留。从 2026-11-19 起统一使用 `docs:` / `feat:` / `test:` / `assets:` 前缀。**不使用 `git rebase` 改写历史**，因为课程要求保留真实过程时间线。

---

## 四、自审清单总结

通过以上 diff 自审，总结出提交前应检查的清单：

| 序号 | 检查项 | 说明 |
|------|--------|------|
| 1 | **无敏感信息** | 密钥、密码、Cookie、未脱敏的个人信息 |
| 2 | **改动与 message 一致** | commit message 描述的内容 = diff 实际改动 |
| 3 | **原子性** | 一次提交只做一类事，不包含无关文件 |
| 4 | **无意外文件** | `git status` 确认没有误 add 的文件 |
| 5 | **编码正常** | 无乱码、UTF-8 编码 |
| 6 | **链接/引用正确** | Markdown 链接、相对路径都可解析 |
| 7 | **边界声明到位** | 涉及模拟数据的改动必须有明确的边界文案 |
| 8 | **体积合理** | 无大体积二进制、无未压缩原图 |

**执行方式：** 每次 `git commit` 前执行 `git diff --staged`，逐项过以上清单，确认无误后再提交。

---

## 五、关键命令速查

| 场景 | 命令 | 说明 |
|------|------|------|
| 丢弃未暂存的修改 | `git restore <文件>` | 恢复到最近一次提交的状态 |
| 取消暂存（已 add 未 commit） | `git restore --staged <文件>` | 从暂存区移回工作区 |
| 撤销已提交的改动 | `git revert <commit-hash>` | 生成一条反向提交，不改写历史 |
| 查看当前变化 | `git diff` | 工作区 vs 暂存区 |
| 查看暂存区变化 | `git diff --staged` | 暂存区 vs 最近提交 |
| 查看某次提交的内容 | `git show <commit-hash>` | 显示提交的 diff |
| 查看提交历史 | `git log --oneline` | 简洁的单行历史 |

---

*操作日期：2026-12-20 · 操作人：Lzzc-b · 对应作业：A2（版本差异审查、提交与受控恢复）*
*Git 提交证据：`db322ad`（test）→ `2795547`（revert）均在远程 main 分支可查*

## 六、核心函数误删与恢复

[第 2 周实验记录](../experiments/Week02/README.md)包含独立基线、误删差异和恢复前后输出。
