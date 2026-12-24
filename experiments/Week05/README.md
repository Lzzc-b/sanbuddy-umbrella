# 第5周 A4：Schema 契约断裂与修复

数据契约要求 umbrella.battery，范围 0–100 的整数。消费方错误地读取顶层 battery，同一份合法 JSON 触发 KeyError。修复后严格读取嵌套路径，输出 battery 82。缺字段或类型越界应在导出校验阶段拒绝，不能静默补值。

文件：schema.json、valid.json、consumer.py（故障）、consumer_fixed.py（修复）。
