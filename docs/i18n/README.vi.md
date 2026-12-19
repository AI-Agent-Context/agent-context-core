# Agent Context Core

[English](../../README.md) · **Tiếng Việt**

Nếu bạn thường xuyên chuyển giữa các AI Agent, bạn có thể dùng Core để thống nhất cách chúng lập kế hoạch, phân công, kiểm tra kết quả và xử lý dữ liệu trong dự án.

| Bạn muốn làm gì? | Cách cài |
|---|---|
| Dùng chung quy tắc và skill trong một dự án | [Cài vào dự án](#cài-vào-dự-án) với `--project` |
| Dùng cùng một bộ quy tắc cho một Agent trên nhiều dự án | [Cài cho từng Agent](#cài-cho-từng-agent) với `--agent` |

[Cách Core hoạt động](#primary-và-worker-phối-hợp-ra-sao) · [Các module](#các-module-của-core) · [Profile](#profile-cá-nhân) · [Skill](#quản-lý-skill) · [Git](#bảo-mật-và-git) · [Kiểm thử](#kiểm-thử-core)

## Cài vào dự án

Bạn cần **Node.js** (`^18.17.0` hoặc `>=20.5.0`), **npm** và **Git**. Mở terminal tại thư mục gốc của dự án rồi chạy lệnh bên dưới.

> [!WARNING]
> Trước khi cập nhật bằng `--project`, hãy sao lưu các file Core bạn đã chỉnh sửa. Installer sẽ liệt kê các file Core hiện có nhưng khác nội dung và hỏi `Do you want to continue? [y/N]` trước khi ghi bất kỳ file nào.

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --project
```

**Sau khi cài**, hãy cấu hình Agent bạn đang dùng để đọc [`GLOBAL_WORKING_CONTEXT.md`](../../GLOBAL_WORKING_CONTEXT.md) ở thư mục gốc mỗi khi bắt đầu session. Chế độ `--project` không tự sửa `AGENTS.md`, `CLAUDE.md` hay các file cấu hình cá nhân của Agent.


### Khi chạy lại installer

- **File bị thiếu** sẽ được tạo lại. Nếu bạn đổi tên một skill, Core giữ bản đã đổi tên và cài lại skill theo tên gốc.
- Nếu có file Core khác nội dung, installer liệt kê các đường dẫn đó và hỏi `Do you want to continue? [y/N]` trước khi ghi. Nhập `y` hoặc `yes` (không phân biệt chữ hoa/thường) sẽ ghi đè các đường dẫn đã liệt kê. Nếu bạn nhập `n`, nhấn Enter, nhập câu trả lời khác hoặc installer không nhận được phản hồi (EOF), toàn bộ quá trình sẽ bị hủy (exit code 1). Cài mới, file giống hệt hoặc chỉ có file thiếu thì không hiện câu hỏi.
- File thừa hoặc đã đổi tên được giữ nguyên; installer không dùng manifest và không xóa file. Đường dẫn symlink bị từ chối. Nếu ghi file lỗi, installer sẽ thử rollback.

Installer từ chối các đường dẫn đi qua symlink hoặc junction. Nếu gặp lỗi khi ghi file, installer sẽ thử rollback các thay đổi trong dự án. Nếu rollback không thành công, hãy kiểm tra các file bị ảnh hưởng trước khi chạy lại.

## Cài cho từng Agent

Chọn lệnh tương ứng để cài trực tiếp Global Working Context vào file hướng dẫn cá nhân của Agent. Bạn có thể chạy lệnh từ bất kỳ thư mục nào. **Nếu bỏ cả `--agent` và tên Agent, installer mặc định chọn Codex.** Installer không tự nhận diện Agent bạn đang dùng.

### Codex

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent codex
```

### Claude Code

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent claude-code
```

### GitHub Copilot CLI

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent copilot-cli
```

### Gemini CLI

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent gemini-cli
```

| Agent | File mặc định | Biến môi trường để đổi thư mục |
|---|---|---|
| Codex | `~/.codex/AGENTS.md` | `CODEX_HOME` |
| Claude Code | `~/.claude/CLAUDE.md` | `CLAUDE_CONFIG_DIR` |
| GitHub Copilot CLI | `~/.copilot/copilot-instructions.md` | `COPILOT_HOME` |
| Gemini CLI | `~/.gemini/GEMINI.md` | Không có |

Khi cập nhật, installer chỉ thay phần nằm giữa hai marker của Core. Bạn nên đặt các quy tắc riêng bên ngoài phần này. Nếu marker bị lặp, sai thứ tự hoặc thiếu một đầu, installer sẽ dừng. File đích cũng không được là symlink.

Khi nhờ Agent tích hợp Core vào một file đã có sẵn hướng dẫn riêng, hãy xem [các phương án cài đặt và xử lý xung đột](../../contexts/INSTALLATION_CONTEXT.md). Các phương án này chỉ áp dụng cho file hướng dẫn của Agent.

## Primary và Worker phối hợp ra sao?

Bạn trao đổi với [Primary](../../contexts/ORCHESTRATION_CONTEXT.md) để chốt yêu cầu, phạm vi và tiêu chí nghiệm thu. Primary có thể trực tiếp đọc tài liệu và mã nguồn để lập kế hoạch hoặc review kết quả.

Khi có [Worker](../../contexts/WORKER_CONTEXT.md) phù hợp, Primary giao cho Worker điều tra nguyên nhân, chỉnh sửa code và chạy test. Nếu nền tảng không hỗ trợ giao việc, Primary có thể tự thực hiện trong phạm vi bạn đã cho phép và sẽ báo cho bạn biết.

- **Chọn model.** Nếu nền tảng cho phép, bạn chọn model cho Worker. Primary dùng lại lựa chọn đó trong session và hỏi trước khi thay đổi cấu hình của nhiệm vụ đang chạy.
- **Khi thiếu thông tin.** Worker gom các câu hỏi gửi cho Primary rồi tạm dừng toàn bộ phần việc của mình. Primary và các Worker khác vẫn có thể tiếp tục những việc độc lập.
- **Khi nghiệm thu.** Ví dụ, nếu bạn yêu cầu sửa lỗi installer, Worker sẽ tái hiện lỗi, sửa và báo cáo [kết quả test](../../contexts/VERIFICATION_CONTEXT.md). Primary đối chiếu báo cáo với tiêu chí đã thống nhất. Nếu bạn báo lỗi vẫn còn, cả nhóm sẽ xem lại từ yêu cầu ban đầu đến cách sửa và cách kiểm tra.

## Các module của Core

Agent đọc Global Working Context trước, sau đó nạp từng module khi cần.

| Module | Khi nào dùng |
|---|---|
| [Orchestration](../../contexts/ORCHESTRATION_CONTEXT.md) | Chọn Worker, giao việc và theo dõi tiến độ |
| [Worker](../../contexts/WORKER_CONTEXT.md) | Nhận nhiệm vụ, xử lý vướng mắc và báo cáo kết quả |
| [Verification](../../contexts/VERIFICATION_CONTEXT.md) | Xác định tiêu chí nghiệm thu, chạy test và review kết quả |
| [Git](../../contexts/GIT_CONTEXT.md) | Làm việc với branch, commit, push và pull request |
| [File](../../contexts/FILE_CONTEXT.md) | Tạo, sửa, backup và dọn dẹp file |
| [Skill](../../contexts/SKILL_CONTEXT.md) | Chọn context chuyên ngành, kiểm tra và đồng bộ skill |
| [Installation](../../contexts/INSTALLATION_CONTEXT.md) | Cài đặt hoặc cập nhật Core |

Khi cài bằng `--project`, bạn sẽ thấy cấu trúc sau. Riêng `.agents/workers/` do Primary tạo khi cần lưu ghi chú cho session.

```text
project/
├── GLOBAL_WORKING_CONTEXT.md
├── contexts/                 # Seven Core modules
└── .agents/
    ├── scripts/              # Read-only skill comparison checks
    ├── skills/               # Bundled project skills
    └── workers/              # Optional private session notes; not installed by Core
```

Khi cài bằng `--agent`, installer lưu các module trong `agent-context-core/contexts/<hash>/` cạnh file hướng dẫn của Agent. Mỗi khi nội dung module thay đổi, installer tạo thư mục mới và giữ lại phiên bản cũ. Chế độ này không cài skill hay script kiểm tra skill.

## Profile cá nhân

Cả hai cách cài đều tạo các file còn thiếu trong `~/.agents/profile/` và giữ nguyên nội dung bạn đã điền. Bạn có thể dùng chung một [Profile](../../profile/README.md) cho nhiều Agent trên cùng máy.

| File hoặc thư mục | Bạn có thể điền gì? |
|---|---|
| `USER_PROFILE.md` | Tên, cách xưng hô và cách bạn muốn Agent trao đổi |
| `PROFESSIONAL_CONTEXT.md` | Công việc hiện tại, vai trò và chuyên môn |
| `CLIENT_CONTEXT.md` | Bối cảnh và yêu cầu riêng của từng khách hàng |
| `writing-samples/` | Email, báo cáo hoặc bài viết mẫu để Agent tham khảo văn phong |

Primary đọc `USER_PROFILE.md` khi bắt đầu session. Các file còn lại chỉ được đọc khi liên quan đến yêu cầu của bạn. Worker chỉ nhận thông tin cần cho nhiệm vụ được giao.

## Quản lý skill

Khi cài bằng `--project`, Core chép từng skill vào `.agents/skills/<tên-skill>/`. Bản hiện tại đi kèm [Anthropic Skill Creator](../../skills/anthropic-skill-creator/SKILL.md) (`anthropic-skill-creator`), giúp bạn tạo skill mới hoặc cải thiện skill hiện có. Thư mục skill có kèm thông tin nguồn và [license](../../skills/anthropic-skill-creator/LICENSE.txt).

Skill không tự chạy sau khi cài. Một số bước đánh giá tùy chọn cần Python hoặc công cụ riêng của Claude Code. Bạn có thể điều chỉnh hoặc bỏ qua các bước đó nếu môi trường hiện tại không hỗ trợ.

### Kiểm tra hai thư mục skill

Nếu Agent đọc trực tiếp `.agents/skills/`, bạn có thể bỏ qua bước này. Nếu Agent dùng thư mục skill riêng trong dự án, hãy thay `<verified-host-project-skill-path>` bằng đường dẫn đã xác nhận và `<skill-name>` bằng tên skill cần kiểm tra.

```sh
node .agents/scripts/check-all-skills.mjs .agents/skills <verified-host-project-skill-path>
node .agents/scripts/check-single-skill.mjs .agents/skills <verified-host-project-skill-path> <skill-name>
```

Lệnh đầu kiểm tra tất cả skill. Lệnh thứ hai chỉ kiểm tra một skill. Cả hai dùng SHA-256 để so sánh nội dung file và cấu trúc thư mục. Các script chỉ đọc và báo khác biệt. Bạn quyết định có sao chép, ghi đè hay xóa skill theo [quy trình đồng bộ](../../contexts/SKILL_CONTEXT.md).

## Bảo mật và Git

Chỉ cấp cho Agent quyền truy cập cần thiết. Khi đọc file hoặc nội dung từ bên ngoài, Agent phải cảnh giác với prompt injection, đặc biệt là yêu cầu tiết lộ token, mật khẩu hoặc dữ liệu cá nhân.

Theo [quy tắc Git của Core](../../contexts/GIT_CONTEXT.md), Agent mặc định không đưa các bản cài của Harness, Profile, ghi chú Worker, log, cache hay backup vào commit. Quy tắc này vẫn áp dụng khi Git đã theo dõi file hoặc dự án không có `.gitignore`. Khi phát triển chính Core, bạn vẫn có thể commit mã nguồn và tài liệu của repo trong phạm vi đã được phép.

Trước khi push, hãy kiểm tra remote, branch đích và toàn bộ commit sắp gửi. Một token đã bị xóa khỏi phiên bản mới nhất vẫn có thể còn trong commit trước đó.

## Dùng Core với các gói chuyên ngành

Core cung cấp quy tắc làm việc chung. Bạn vẫn cần bổ sung yêu cầu riêng của dự án, Domain Context hoặc rubric nếu công việc đòi hỏi.

Coding, Research và Grading là các package riêng. Nếu installer của một package chỉ chép `GLOBAL_WORKING_CONTEXT.md`, Agent sẽ thiếu bảy module. Hãy kiểm tra thư mục `contexts/` trong dự án và đảm bảo các module cùng phiên bản với Global Working Context.

## Kiểm thử Core

Từ thư mục gốc của [repo Core](https://github.com/AI-Agent-Context/agent-context-core), chạy bộ test của installer.

```sh
node --test
```

Để xem những file nào sẽ được đưa vào package mà không tạo tarball, chạy lệnh sau.

```sh
npm pack --dry-run --json
```

Installer dùng các API có sẵn của Node.js và không cần cài thêm runtime dependency.
