# M1-B 第8～10课 TTS 批量音频生成

## 生成范围
- 从 `audio-manifest.json` 自动读取第8、9、10课的93条映射。
- 输出到manifest中已有的 `audio/lesson08/`、`audio/lesson09/`、`audio/lesson10/` 路径。
- 词汇与例句优先使用manifest中的reading字段；双人对话逐行合成并交替使用两种声音。
- 输出MP3，24kHz、单声道、128kbps；网页播放器直接读取manifest中的src。

## 引擎与声音
- 使用VOICEVOX Engine CPU版，使用引擎内置日语读音与重音处理。
- 默认主声音：VOICEVOX:四国めたん（ノーマル）；对话第二角色：VOICEVOX:青山龍星（ノーマル）。
- 这是合成语音，不是真人录音；项目交付时明确标注VOICEVOX及声音来源。
- 使用时须遵守VOICEVOX引擎及各角色当前使用条款和署名要求。

## 执行方式
GitHub Actions工作流 `.github/workflows/generate-lesson-audio.yml` 在开发分支相关文件更新时运行，也支持手动触发。工作流启动VOICEVOX、校验93条清单、逐条生成MP3并提交回 `feat/m1-lessons-8-13`。

## 失败保护
- 条目数量不等于93、文本缺失、路径不安全或合成失败时立即停止。
- 已存在且大于1KB的音频默认跳过；设置 `FORCE_AUDIO=1` 才重新生成。
- 不触碰main、PR合并、Cloudflare生产环境及M0核心文件。
