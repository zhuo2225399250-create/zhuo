---
name: interior-design-local
description: 室内设计工作流，适用于餐饮空间、住宅和商业空间的测绘整理、平面规划、材料方案、SketchUp建模、Tripo AI资产生成与效果图提示词。
---

# 室内设计本地 Skill

## 默认工作流程

1. 读取测绘资料，确认面积、层高、柱网、门窗和机电限制。
2. 拆分入口、前厅、用餐区、后厨、仓储、卫生间、设备和服务动线。
3. 先校核尺寸与动线，再确定风格、材料、色彩和灯光。
4. 先建立可编辑白模和组件结构，再生成细节模型和效果图。
5. 输出时区分已确认数据、设计假设和待现场复核项。

## 餐饮空间检查项

- 顾客动线与员工动线尽量分离。
- 入口、收银、等位、就餐和取餐位置要连贯。
- 后厨出餐、回收、洗消和垃圾清运要有清晰路径。
- 桌椅、过道、门扇开启范围和设备检修空间按实际尺寸检查。
- 排烟、给排水、燃气、电箱、空调和消防点位标记为工程条件。

## SketchUp 规则

- 模型单位使用毫米。
- 标签按 `00_SITE`、`10_ARCH`、`20_FURNITURE`、`30_MATERIAL`、`40_LIGHTING`、`50_EQUIPMENT` 分类。
- 组件使用可识别名称，例如 `TABLE_1200x600`、`CHAIR_DINING_A`。
- 生成的 Tripo 模型先作为独立组件导入，检查比例和原点后再并入主模型。

## Tripo AI

使用 Tripo 文生3D或图生3D生成家具、灯具、装饰构件和软装资产。提示词应包含对象、风格、材质、结构细节、尺度感、视角和输出用途。生成文件必须下载保存，并人工复核比例、拓扑和材质。

示例提示词：

modern restaurant banquette seating, walnut veneer base, warm gray fabric upholstery, concealed plinth, realistic proportions, clean topology, centered product view, suitable for SketchUp reference
