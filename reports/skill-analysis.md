# 原始 Game Studio Skill 源码分析

## 分析范围与来源

本报告依据本机插件目录 `/home/ming/.codex/.tmp/plugins/plugins/game-studio/` 中的实际文件，以下路径均相对于该目录。项目的 `skills/original/` 当前为空；本次没有复制、修改或执行原始插件。由于来源是本机临时插件目录，不能仅凭路径确认它与课程指定版本完全一致，也不能保证其长期可用。

`.codex-plugin/plugin.json` 声明插件名称 `game-studio`、版本 `0.1.2`、作者 OpenAI、仓库 `https://github.com/openai/plugins` 和许可证 `MIT`。这是清单中的声明；本次未在所检查的插件目录中发现独立许可证正文，也未验证上游具体提交。正式归档前应核实版本、来源和许可证正文。

检查范围包括：主 Skill、八个子 Skill 及各自的 `agents/openai.yaml`，16 个 `references/*.md`，三个 `scripts/*.py`，以及插件清单。图标 PNG/SVG 是展示资源，不是可执行工作流。本次为静态源码分析，没有调用原 Skill 或验证其运行效果。

## 1. 功能与适用场景

`skills/game-studio/SKILL.md` 是浏览器游戏开发的总入口，负责游戏类型与技术路线分类，将架构、2D、3D、素材、UI 和测试任务转给对应专业 Skill，并保持决策一致。适合尚未确定技术栈、需要规划游戏，或同时涉及开发与测试的任务。明确属于具体运行时、素材、前端或 QA 的任务应转交对应子 Skill，而非一直停留在总入口。

| 子 Skill 路径（`skills/` 下） | 职责 |
| --- | --- |
| `web-game-foundations/SKILL.md` | 游戏状态、渲染、输入、资源和调试边界 |
| `phaser-2d-game/SKILL.md` | Phaser 2D 场景、系统、动画和 HUD |
| `three-webgl-game/SKILL.md` | 原生 Three.js 3D 运行时 |
| `react-three-fiber-game/SKILL.md` | React 中的 React Three Fiber 3D 场景 |
| `web-3d-asset-pipeline/SKILL.md` | GLB/glTF 资产导出、优化与运行时验证 |
| `sprite-pipeline/SKILL.md` | 2D 动画条生成、统一缩放和预览 |
| `game-ui-frontend/SKILL.md` | HUD、菜单、交互和响应式界面 |
| `game-playtest/SKILL.md` | 浏览器试玩、视觉 QA 和问题报告 |

## 2. 触发机制

主 Skill 的 front matter 描述其适合早期浏览器游戏任务，尤其是需要跨设计、实现、资产与试玩选择工作流时；正文列出适用和不适用条件。明确意图后按分类路由到子 Skill，各子 Skill 的 front matter 和正文也分别限定适用范围，例如 `skills/game-playtest/SKILL.md` 对应浏览器试玩与 QA。这里看到的是供宿主和模型判断的描述及路由指令；源码本身没有展示一个确定的关键词匹配器或自动调用实现，不能将自然语言路由等同于已验证的自动触发。

`skills/game-studio/agents/openai.yaml` 的 `interface` 提供显示名、简短介绍和默认提示；其他子 Skill 也有对应配置。这些是界面元数据，不能据此断言它们独立实现了触发或执行。`.codex-plugin/plugin.json` 中 `skills: "./skills/"` 指向插件 Skill 目录。

## 3. `name` 和 `description`

`skills/game-studio/SKILL.md` 的 YAML front matter 定义 `name: game-studio` 和说明何时用于浏览器游戏规划的 `description`。前者是 Skill 的名称标识，后者概括能力和适用条件，为发现与选择提供信息；各子 Skill 使用同样结构区分职责。具体发现、匹配和加载策略由宿主决定，不能仅凭这些字段证明 Skill 已注册或成功调用。

## 4. 技术栈选择

主 Skill 与 `references/engine-selection.md` 给出以下默认路线：

- 2D 精灵、网格和平台游戏默认 Phaser；`skills/phaser-2d-game/SKILL.md` 推荐 Phaser、TypeScript、Vite 和 DOM HUD。
- 普通 TypeScript/Vite 中的明确 3D 任务选择原生 Three.js；React 应用中需要声明式场景和共享状态时选择 React Three Fiber。
- 自定义渲染器或着色器优先需求才考虑原始 WebGL；Babylon.js 和 PlayCanvas 是可比较的替代路线，用户明确选择时应尊重。细节见 `references/alternative-3d-engines.md`、`references/threejs-stack.md` 和 `references/react-three-fiber-stack.md`。
- 3D 资源默认 GLB/glTF 2.0，按需要使用加载器、压缩与 Rapier；详见 `skills/three-webgl-game/SKILL.md` 和 `skills/web-3d-asset-pipeline/SKILL.md`。

这是插件的默认偏好，而非所有 2D 游戏都必须使用 Phaser。本项目已约定原生 HTML/CSS/JavaScript、轻量和静态部署，因此可用原生 DOM 或 Canvas 实现网格游戏，具体渲染方式需结合实现复杂度决定。

## 5. 设计与开发流程

`skills/game-studio/SKILL.md` 的流程依次确定游戏体验与玩家动作、核心循环和失败/进度、选择技术路线、设计 UI、选择素材流程，最后进入试玩。`skills/web-game-foundations/SKILL.md` 要求在编码前确定输入动作映射、模拟与渲染边界、资源、HUD、存档及诊断边界。`references/phaser-architecture.md` 进一步把规则状态放在 simulation，场景通过桥接适配画面，DOM 负责 HUD。

`skills/game-ui-frontend/SKILL.md` 强调先定义视觉方向与层级、保护游戏区域、兼顾桌面和移动端，并减少无意义动画。素材方面，`skills/sprite-pipeline/SKILL.md` 从已确认的种子帧出发，生成整条动画、统一缩放和锚点、预览后再验收；3D 流程则在 `references/web-3d-asset-pipeline.md` 中要求清理、导出、优化并在运行时验证。

三个实际脚本分别用于构建透明编辑画布（`scripts/build_sprite_edit_canvas.py`）、按统一比例及底部中心锚点拆分帧（`scripts/normalize_sprite_strip.py`）、生成棋盘背景预览图（`scripts/render_sprite_preview_sheet.py`）；它们依赖 Pillow，具体行为以脚本为准。源码要求预览和引擎内检查，不能把生成素材当成已验收。

## 6. Reference 的组织与按需加载

主 Skill 的 References 列出引擎选择、技术栈、启动示例、UI 提示和测试清单；各子 Skill 通过相对路径链接更具体的参考资料。实际使用时可先读主路由，再根据分类读取相关子 Skill 和参考文件，例如 2D 架构读取 `references/phaser-architecture.md`，试玩读取 `references/playtest-checklist.md`，而不是把全部 3D 材料都用于简单网格游戏。这是基于文件分工的按需阅读方式；源码提供链接和路由建议，并未展示自动加载器或保证按需加载的执行机制。

其余参考文件分别覆盖 `references/frontend-prompts.md` 的提示模板、`references/sprite-pipeline.md` 的精灵规范、`references/three-webgl-architecture.md` 和 `references/three-hud-layout-patterns.md` 的 3D 架构与界面、`references/threejs-vanilla-starter.md` 与 `references/react-three-fiber-starter.md` 的启动示例、`references/gltf-loading-starter.md`、`references/rapier-integration-starter.md` 以及 `references/webgl-debugging-and-performance.md`。它们是参考材料，不代表本项目需要引入这些依赖。

## 7. 测试与验收

`skills/game-playtest/SKILL.md` 建议启动游戏、操作主要行为、截取代表状态、分别检查 UI 和渲染层，再按严重程度报告问题。Canvas/WebGL 项目要求截图，因为仅检查 DOM 无法发现视觉问题；无法稳定自动化时应进行结构化人工试玩并留证。测试内容包括桌面/移动视口、键盘与指针、暂停、界面遮挡、状态反馈及按需的性能排查。`references/playtest-checklist.md` 进一步要求记录复现步骤和可能负责的子系统。

这些是原始 Skill 的测试指导，不是本项目已执行的测试。它未针对机器人推箱子任务列出每一关可解、连续推箱和目标点判定等专门验收用例，需针对本项目补充。

## 8. 值得保留的设计

- 先定义玩家动作、核心循环和胜负条件，再实现（`skills/game-studio/SKILL.md`）。
- 将规则状态、输入和显示分离，避免 UI 或渲染对象成为规则真相来源（`skills/web-game-foundations/SKILL.md`）。
- 为界面保留清晰层级、移动端适配和减少不必要动画（`skills/game-ui-frontend/SKILL.md`）。
- 真实启动、操作、截图并按复现步骤记录问题；人工反馈后复测（`skills/game-playtest/SKILL.md`、`references/playtest-checklist.md`）。
- 主流程精简，复杂领域资料分离，并通过路径关联（主 Skill 和各子 Skill 的 References）。

## 9. 不适合当前小游戏的部分

- Phaser、TypeScript、Vite 的默认组合针对通用 2D 开发，并非当前静态个人主页所必需；直接采用会增加工具链和依赖（`skills/phaser-2d-game/SKILL.md`）。
- 3D 场景、GLB、Rapier、相机、WebGL 性能诊断及相关素材工作流对当前 2D 收纳任务没有直接必要（`skills/three-webgl-game/SKILL.md`、`skills/web-3d-asset-pipeline/SKILL.md`）。
- 复杂逐帧精灵生成与 Pillow 工具只在确有动画素材需求时有价值，不能作为简单棋盘原型的先决条件（`skills/sprite-pipeline/SKILL.md`）。
- 通用架构中的存档、资源清单与复杂场景划分应按实际需求取舍，避免为小型页面游戏过度设计（`skills/web-game-foundations/SKILL.md`、`references/phaser-architecture.md`）。
- `references/gltf-loading-starter.md` 使用 `/assets/hero.glb` 和 `/draco/` 根路径示例；直接照搬到 GitHub Pages 项目子路径可能失效。该示例属于 3D 场景，当前项目应坚持相对路径。

## 10. 可落地的改造建议

以下是针对本项目的建议，尚未实施或验证：

1. 将独立 Robot Game Studio Skill 定位为嵌入静态个人主页的轻量网格游戏，明确原生 HTML/CSS/JavaScript 优先、相对路径和 GitHub Pages 子路径约束。
2. 把关卡、墙、目标点、箱子和机器人表示为可验证的数据；把移动和推动规则与显示、键盘和触屏输入分离，避免单次按键重复计步或穿墙。
3. 增加明确的游戏闭环：关卡选择、移动、碰撞、推箱、所有目标点满足后的胜利、步数、重新开始和下一关；对无法推动的动作定义一致的计步行为。
4. 增加专项验收参考：墙和边界碰撞、箱子被阻挡或连续推动、目标点覆盖、完成后状态、重置、每关可解、键盘与移动按钮、窄屏及页面导航回归。
5. 保留通用试玩方法并增加证据模板：注明环境、操作、预期与实际结果、截图和未验证事项；区分自动检查与人工验收，不虚构记录。
6. 在 Skill 正文中定义触发条件、最小执行流程与引用规则，将关卡设计、测试清单、部署检查分放 references；实施后另行验证发现、调用、引用加载、运行与人工验收，不能仅凭文件存在认定成功。
7. 在保存原始版本前核实来源、提交和许可证正文，并记录改造差异；不要把本机临时目录当作可靠的长期归档。
