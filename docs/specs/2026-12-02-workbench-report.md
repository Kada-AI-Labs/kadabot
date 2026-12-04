# 工作台报告阅读与来源

已选D03读取UTF-8 `.report.json` 原交付文件，最大1MiB。它是现有产物格式的可选展示，没有独立存储、执行工具或新权限；已有HTML产物继续使用原隔离预览。

```json
{
  "title": "报告标题",
  "subtitle": "可选副标题",
  "description": "可选导语",
  "summary": "简明结论",
  "sections": [{
    "id": "comparison",
    "title": "供应商对比",
    "text": "核对范围或正文",
    "chart": {"unit": "¥", "max": 1400, "note": "同一基准", "items": [{"label": "A", "value": 1250}, {"label": "B", "value": 1180, "highlight": true}]},
    "table": {"columns": ["供应商", "报价"], "rows": [["A", "1250"], ["B", "1180"]]},
    "sources": [{"name": "报价单A.txt", "artifact": 1, "note": "来源说明"}]
  }]
}
```

`subtitle`、`description`以及节内`text`、`chart`、`table`、`sources`可省略。节ID为唯一ASCII标识；最多24节。图表最多30项，值为0至正数max范围内的有限数；条长直接按value/max计算，不能截轴放大差异。表格最多12列、200行，每行列数一致。来源每节最多30个。

`sources.artifact`是同一次`task_submit.artifacts`数组中的0起始编号。服务不接受path或URL形式的来源，也不根据文件名猜测磁盘文件。来源只有在同次已核验交付中且当前原字节匹配时可打开；历史交付同时绑定deliveryId。没有交付的编号标为不可用；变化后的文件拒绝原sha256请求。报告声明来源不代表其结论真实性已核实。

显示通过DOM文本节点完成，报告不执行HTML/脚本。打开来源复用原工作台产物预览路由，仍校验当前项目、任务、交付与文件哈希。导出原报告JSON复用原10分钟、16项上限的页面快照缓存，报告条目只允许下载，不能用HTML入口执行。打印菜单明确只输出当前章节。

验证：`test/workbench-report.test.ts`覆盖格式边界、来源编号、同次交付、跨项目拒绝与变化后失效；真实浏览器验证来源打开、章节切换、关闭和回到原会话。
