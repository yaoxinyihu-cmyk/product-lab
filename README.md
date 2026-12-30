# MoodPaw 毛语

[直接制作表情包](https://yaoxinyihu-cmyk.github.io/product-lab/moodpaw.html)

基于 [PET-MOUTHPIECE](https://github.com/CageEcho/PET-MOUTHPIECE) 改版。本仓库也保留独立的 Single2Multi 静态页面。

## 开发
Node 24，依次运行 npm ci、npm run dev。生产构建 npm run build -- --base=./，发布 dist 目录。moodpaw.html 为独立快照，源码修改后以新构建为准。运行 node test.mjs 验证换句逻辑。

App.tsx 管理照片、候选和锁定状态。vision.ts 按需在浏览器加载 Transformers.js 与 Xenova/clip-vit-base-patch32，分别匹配五种动作和四种表情。首次下载较大，需要能访问 jsDelivr 与 Hugging Face。结果是候选标签中的相对匹配，仅供娱乐，不能判断真实情绪。失败可手选。未启用识别时自动模式仅取画面色调。memeEngine.ts 使用 Canvas 绘制原图和文字。照片不上传。

## 素材
配文参考 [毒鸡汤](https://github.com/gogobody/dujitang) 与 [everyhours-dujitang](https://github.com/wuhaohao1234/everyhours-dujitang) 的反转句式重新编写，未直接导入第三方句库。
首页图片来自 Unsplash [黑白猫](https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba)、[边牧](https://images.unsplash.com/photo-1587300003388-59208cc962cb)、[橘猫](https://images.unsplash.com/photo-1573865526739-10659fec78a5)。
