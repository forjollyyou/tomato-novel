# 番茄免费小说 - 书籍索引系统实现计划

## [x] Task 1: 创建书籍索引文件
- **Priority**: P0
- **Depends On**: None
- **Description**: 创建books_index.json文件，包含书籍元数据结构（书籍ID、书名、作者、简介、分类、状态、热度、评分、是否收藏等）
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic`: 验证索引文件存在且结构正确
  - `programmatic`: 验证至少包含8本书籍数据
- **Notes**: 参考现有的books.js中的书籍信息

## [x] Task 2: 创建用户文件夹结构
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 创建user_data文件夹，用于存储用户相关数据，包括书籍内容和阅读进度
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic`: 验证user_data文件夹存在
  - `programmatic`: 验证书籍内容文件正确存储
- **Notes**: 将现有书籍内容从books.js迁移到独立文件

## [x] Task 3: 修改首页推荐榜动态渲染
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 修改index.html，使用JavaScript动态读取索引文件并渲染推荐榜单
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic`: 推荐榜显示索引文件前8本书
  - `human-judgement`: 榜单布局与原有样式一致
- **Notes**: 保持现有UI样式，仅修改数据来源

## [x] Task 4: 实现搜索功能
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 完善搜索栏功能，支持按书名、作者关键词搜索，显示搜索结果列表
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `programmatic`: 输入关键词后正确过滤书籍
  - `programmatic`: 搜索结果支持点击跳转到阅读器
- **Notes**: 添加搜索结果页面或模态框展示

## [x] Task 5: 实现收藏功能
- **Priority**: P1
- **Depends On**: Task 1
- **Description**: 实现书籍收藏功能，收藏状态持久化到localStorage，书架页面展示收藏书籍
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `programmatic`: 收藏状态切换正确
  - `programmatic`: localStorage正确存储收藏列表
- **Notes**: 在书籍卡片上添加收藏按钮

## [x] Task 6: 更新阅读器页面
- **Priority**: P1
- **Depends On**: Task 2
- **Description**: 修改reader.html，从用户文件夹读取书籍内容
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic`: 正确加载对应书籍内容
  - `programmatic`: 章节导航正常工作
- **Notes**: 保持现有阅读器功能不变

## [x] Task 7: 整合所有页面
- **Priority**: P1
- **Depends On**: Tasks 3-6
- **Description**: 确保所有页面（首页、书架、短剧、我的）都能正确读取索引文件并正常工作
- **Acceptance Criteria Addressed**: AC-2, AC-3, AC-4
- **Test Requirements**:
  - `human-judgement`: 各页面导航正常
  - `human-judgement`: 书籍点击跳转阅读器正常
- **Notes**: 测试完整的用户流程