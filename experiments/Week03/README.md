# 第 3 周 · 两个克隆同时修改同一文件

2026-12-23 | AI 在一台电脑上操作 A、B 两个克隆，共用本地裸仓库。下文为实测记录，路径已脱敏。未向伞伴主分支推送冲突样例。

## 实验结果

从相同的 demo.txt 出发，A 把首行 alert=off 改成 alert=banner，B 把末行 battery=82 改成 battery=10。A 先推送成功，B 后推被拒。两处修改位于不同的行，仍触发了拒推。

B 执行 fetch 后，左右提交数为 1 和 1。祖先检查退出码为 1，说明 B 的本地历史尚未包含远程最新提交。直接用 B 更新远程会丢掉 A 的分支进展，因此无法快进。这与文件是否存在同一行的文本冲突是两个问题。

B 合并 origin/main 后重新推送，A 快进同步。脚本核对了两份文件内容、两个工作区状态，以及两个 HEAD 与远程 main 的提交号。两处修改均保留，三个提交号相同，工作区干净。

## 课程协作待补

两位同学需在允许推送的校内 GitLab 测试仓库分别操作。记录远程地址（去除凭据）、共同基线、后推者拒推截图、fetch 后的提交图和最终提交链接。以下本地演练不作为双人操作证明。

## 命令与输出

在实验根目录执行标为 [.] 的命令，其余方括号表示工作目录。首次 add 前创建四行初始数据，克隆 B 后按上文分别编辑，再执行两次 commit。

```text
[.] git init -q --bare -b main remote.git  (exit 0)

[.] git clone -q http://127.0.0.1:53237/remote.git A  (exit 0)
warning: You appear to have cloned an empty repository.

[A] git add demo.txt  (exit 0)

[A] git commit -m test:baseline  (exit 0)
[master (root-commit) 512bd1d] test:baseline
 1 file changed, 4 insertions(+)
 create mode 100644 demo.txt

[A] git branch -M main  (exit 0)

[A] git push -u origin main  (exit 0)
To http://127.0.0.1:53237/remote.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.

[.] git clone -q http://127.0.0.1:53237/remote.git B  (exit 0)

[A] git commit -am test:change-A  (exit 0)
[main 6a82fe9] test:change-A
 1 file changed, 1 insertion(+), 1 deletion(-)

[B] git commit -am test:change-B  (exit 0)
[main 7618794] test:change-B
 1 file changed, 1 insertion(+), 1 deletion(-)

[A] git push origin main  (exit 0)
To http://127.0.0.1:53237/remote.git
   512bd1d..6a82fe9  main -> main

[B] git push origin main  (exit 1)
To http://127.0.0.1:53237/remote.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'http://127.0.0.1:53237/remote.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.

[B] git fetch origin  (exit 0)
From http://127.0.0.1:53237/remote
   512bd1d..6a82fe9  main       -> origin/main

[B] git rev-list --left-right --count main...origin/main  (exit 0)
1	1

[B] git log --graph --oneline --all  (exit 0)
* 7618794 test:change-B
| * 6a82fe9 test:change-A
|/
* 512bd1d test:baseline

[B] git merge-base --is-ancestor origin/main main  (exit 1)

[B] git merge --no-edit origin/main  (exit 0)
Auto-merging demo.txt
Merge made by the 'ort' strategy.
 demo.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

[B] git push origin main  (exit 0)
To http://127.0.0.1:53237/remote.git
   6a82fe9..edbb22d  main -> main

[A] git pull --ff-only origin main  (exit 0)
From http://127.0.0.1:53237/remote
 * branch            main       -> FETCH_HEAD
   6a82fe9..edbb22d  main       -> origin/main
Updating 6a82fe9..edbb22d
Fast-forward
 demo.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

[A] git status --porcelain  (exit 0)

[A] git show HEAD:demo.txt  (exit 0)
alert=banner
mode=demo
version=1
battery=10

[B] git status --porcelain  (exit 0)

[B] git show HEAD:demo.txt  (exit 0)
alert=banner
mode=demo
version=1
battery=10

[A] git rev-parse HEAD  (exit 0)
edbb22db6c1803cce15537cd55005b5fc9ed256b

[B] git rev-parse HEAD  (exit 0)
edbb22db6c1803cce15537cd55005b5fc9ed256b

[remote.git] git rev-parse main  (exit 0)
edbb22db6c1803cce15537cd55005b5fc9ed256b
```
