# 方见 · 空间思维实验室

用于亲子数学教学的响应式 3D 方块工作台。使用 TypeScript、Three.js 和 Vite，数据保存在当前浏览器，没有账号或云端同步。

- 在线体验：[方见 · 空间思维实验室](https://skyfei996.github.io/fangjian-spatial-lab/) 。
- 公开源码：[GitHub 仓库](https://github.com/Skyfei996/fangjian-spatial-lab) 。
- 手机编辑：[浏览器代码编辑器](https://github.dev/Skyfei996/fangjian-spatial-lab) 。

## 启动

需要 Node.js 22.12 及以上版本；本版使用 Node.js 24 验证。

```powershell
npm install
npm run dev
```

打开终端显示的 Local 地址，默认是 `http://localhost:5173/`。端口已占用时以 Vite 输出为准。

手机与电脑连接同一局域网后，在手机浏览器打开 `http://<电脑局域网 IP>:5173/`。需要电脑保持运行，且网络允许访问该端口。

## 消失的桥

本地首页进入河湾村。洪水冲断了桥，机器人小满要回到对岸。点击河面格子铺路，点击已有桥面加高，拆除时每次取走一列的顶层。桥面按 9 × 9 网格搭建，最高七层，总计最多 300 块。拖动旋转视角，滚轮或双指缩放，触屏再点一次确认。可用右侧俯视按钮查看被挡住的水格。

点击「出发」让小满沿相邻桥面行走，每步最多上下一层。可以直接过河，也可以把路接到星星下方，小满会优先带星星回家，点亮小屋。到达后点击「改造」保留桥面重新挑战。搭桥进度只保留到离开页面为止。

右上角菜单可进入影子关卡或空间实验室。

## 方块奇境

从菜单选择「影子关卡」进入 3D 浮空岛。点击棋盘或方块外侧面搭建，拖动旋转视角。手机上先点预览，再点同一处确认。前方以岛上的标记为准。点击顶部关卡编号自由选关。

- 第 1～5 关匹配单面影子，第 6～10 关保留原方块并藏起一个新方块，第 11～15 关同时匹配多个方向的影子。
- 棋盘为 3 × 3，最高三层。绿色表示匹配，蓝色虚线表示缺少，红色表示多出。点击「检查答案」判题，每关首次通过获得一颗星。通关记录保存在当前浏览器。
- 点击「空间实验室」进入原工作台，点击工作台左上角品牌返回河湾村。切换页面前请保存需要保留的作品。

## 空间实验室功能

- 自由搭建：单位正方体的添加、移除、换色、撤销与重做；内置阶梯、转角和拱门模型。
- 观察：自由旋转、缩放和平移，前、后、左、右、上、下六个标准视角；题目的前方保持固定。
- 三视图：实时生成正面、左面与上面视图；点击二维格子，关联高亮对应的立体方块。
- 动手做题：画出正面图形；增加一个方块并保持左视图不变。提供校验、提示与重新尝试。
- 一起讲解：分步观察方向、查找重叠方块、切换立体角度验证。
- 作品：手动保存到当前浏览器；导出和导入 JSON，跨设备迁移模型。
- 手机布局：底部展开工具面板、触摸旋转和缩放；添加时先点预览，再点同一处确认，移除时同样需要点选后确认。

鼠标左键拖动旋转，滚轮缩放，右键拖动平移。触摸设备单指拖动旋转，双指捏合缩放，双指拖动平移。键盘支持 `Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` 重做、`Ctrl/Cmd+S` 保存。

当前支持以整数网格摆放单位正方体，搭建范围为 9 × 9，最高七层、最多 300 块。导入文件上限为 150 KB。自由搭建允许拱门、悬挑及空洞，不自动模拟重力。

## 验证

```powershell
npm run check
npm test
npm run build
```

`dist/` 为生产构建结果。几何规则与题目校验见 `src/geometry.ts`，测试位于 `tests/geometry.test.ts`。项目约束见 [AGENTS.md](AGENTS.md)，进度与后续范围见 [ROADMAP.md](ROADMAP.md)。

## GitHub Pages 发布

仓库已启用 GitHub Actions 作为 Pages 发布源。推送到 `main` 后，`.github/workflows/deploy.yml` 自动安装依赖、检查类型、运行测试、构建并发布；也可以在 [Actions](https://github.com/Skyfei996/fangjian-spatial-lab/actions) 中手动执行。发布只使用 GitHub 内置的临时授权，无须保存个人 token 到仓库。

构建会按仓库名设置资源路径，适用于 `https://<用户名>.github.io/<仓库名>/` 形式的项目站点。本地模拟该路径的命令为：

```powershell
npm run build -- --base=/fangjian-spatial-lab/
```

## 手机编程

手机浏览器可打开 [github.dev 编辑器](https://github.dev/Skyfei996/fangjian-spatial-lab) 编辑和提交文件；需要终端、测试或运行预览时，在仓库的 Code → Codespaces 中创建开发环境，也可以打开 [Codespaces 创建入口](https://codespaces.new/Skyfei996/fangjian-spatial-lab) 。本项目的 `.devcontainer/devcontainer.json` 提供 Node.js 24、自动安装依赖并转发预览端口；环境创建后运行 `npm run dev`，从端口面板打开 5173。

Codespaces 的使用受 GitHub 账号额度及计费设置限制。手机编辑后提交到 `main`，即可触发 Pages 更新。作品仍保存在各自浏览器中，发布网站不会同步模型数据。
