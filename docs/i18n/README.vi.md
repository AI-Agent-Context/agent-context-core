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
- File thừa hoặc đã đổi tên được giữ nguyên; installer không dùng manifest và không xóa file. Đường dẫn symlink bị từ chối.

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

Bạn và [Primary](../../contexts/ORCHESTRATION_CONTEXT.md) cùng thống nhất yêu cầu, phạm vi, kế hoạch và tiêu chí nghiệm thu trước khi bắt đầu công việc phụ thuộc vào quyết định đó. Theo mặc định, Primary điều phối và có thể trực tiếp đọc tài liệu, mã nguồn để lập kế hoạch hoặc review; Worker phù hợp thực hiện điều tra kỹ thuật, triển khai và kiểm tra được giao. Khi không thể giao việc, Primary có thể tự thực hiện công việc đã được cho phép và phải báo rõ phương án này. Primary chịu trách nhiệm điều phối, thực hiện các quyết định đã chốt và nghiệm thu kỹ thuật theo tiêu chí đã thống nhất; bạn quyết định kết quả có đáp ứng nhu cầu của mình hay không.

Primary lập kế hoạch chi tiết theo hướng đã thống nhất và có thể tự xử lý việc đơn giản, rõ ràng. Nếu còn lựa chọn chưa chốt, kể cả thay đổi có thể hoàn tác, Worker hỏi Primary và Primary trao đổi với bạn. Primary dùng tiếng Việt khi trao đổi với bạn. Các Agent dùng tiếng Anh khi trao đổi nội bộ và ghi báo cáo.

Dựa trên yêu cầu của nhiệm vụ, Primary đề xuất model và mức độ reasoning của Worker từ các lựa chọn thực sự được host hỗ trợ. Bạn chấp thuận đề xuất hoặc chọn một lựa chọn được hỗ trợ khác. Primary tôn trọng lựa chọn chủ động của bạn và dùng lại chấp thuận còn hiệu lực cho các nhiệm vụ phù hợp tiếp theo mà không hỏi lại. Primary giải thích giới hạn của nền tảng và không được âm thầm thay bằng cấu hình khác nếu lựa chọn yêu cầu không khả dụng. Sau khi đã bàn giao nhiệm vụ và hoàn tất review kỹ thuật, Primary phải loại trừ các nguyên nhân khác trước khi đề xuất nâng model hoặc mức reasoning, đồng thời nêu bằng chứng làm căn cứ. Câu hỏi của Worker có nghĩa là Worker đang chờ câu trả lời, không phải dấu hiệu về năng lực. Đề xuất nâng cấp sau khi bàn giao không làm tạm dừng quy trình: giữ lại tiến độ hợp lệ và chỉ chờ bạn chọn trước khi bắt đầu nhiệm vụ tiếp theo bị ảnh hưởng.

Primary quản lý `.agents/workers/<session-id>-<session-name>/session.md` tại thư mục gốc của dự án. File này lưu thông tin nhận diện session, phân công, trạng thái và kết quả có thể dùng lại để chọn Worker phù hợp. Mỗi Worker tự ghi báo cáo riêng như `worker-01.md` trong cùng thư mục. Không ghi thông tin bí mật. Primary cập nhật tiến độ theo sự kiện và báo kịp thời các phát hiện quan trọng, trở ngại, quyết định, thời điểm tạm dừng và kết quả.

Trong phạm vi đã duyệt, Worker có thể điều tra, triển khai, kiểm tra, dùng tài nguyên tạm thời, tạo checkpoint và tối ưu công việc. Worker báo Primary khi cần thay đổi phạm vi, kiến trúc, hành vi, bảo mật, chi phí, tính tương thích hoặc quyền hạn. Worker có thể xác minh Feedback và sửa lỗi thuộc nhiệm vụ đã giao. Nhiệm vụ mới phải qua Primary. Sau khi bạn và Primary chốt thay đổi kế hoạch, chỉ những Worker bị ảnh hưởng mới cần dừng để nhận hướng dẫn mới, trừ khi có lệnh dừng khác đang áp dụng.

Khi hỏi Worker khác, bên hỏi tạm dừng toàn bộ nhiệm vụ của mình. Worker đang chờ hoặc tạm dừng vẫn có thể trả lời bằng thông tin đã có. Không chuyển tiếp câu hỏi. Nếu chỉ chờ câu trả lời của Worker khác, bên hỏi được tiếp tục sau khi nhận đủ thông tin và kiểm tra lại trạng thái, quyền hạn. Hết thời gian chờ không có nghĩa là đã được chấp thuận hay có thể tự suy đoán.

Khi Worker báo Primary về thông tin còn thiếu, quyết định chưa chốt hoặc bất đồng chưa giải quyết được, toàn bộ quy trình tạm dừng, kể cả việc độc lập. Trong thời gian này, Primary chỉ được giao một cấp điều tra để giải quyết blocker. Nếu phát sinh blocker khác, Worker báo lại Primary và không mở thêm cấp điều tra. Tiến trình không thể tạm dừng chỉ được hoàn tất đơn vị an toàn hiện tại. Không bắt đầu đơn vị tiếp theo. Phải kiểm tra lại kết quả đang chờ trước khi dùng.

**Khi Primary đã ra lệnh Pause, Worker phải đợi Primary gửi Resume**, kể cả khi đã nhận câu trả lời từ Worker khác. Primary kiểm tra lại mọi điều kiện còn vướng, kể cả yêu cầu dừng của bạn, trạng thái công việc và quyền hạn trước khi cho từng Worker tiếp tục. Nếu chưa có cách xử lý an toàn được phép, công việc vẫn tạm dừng. Khi bạn hủy, các nhiệm vụ và Worker thuộc phạm vi hủy phải dừng.

Worker cập nhật tiến độ ở các mốc có ý nghĩa, báo sớm trở ngại và gửi báo cáo hoàn tất kèm bằng chứng. Chỉ các khẳng định mang tính quyết định mới cần nhãn: **VERIFIED** kèm kiểm tra, kết quả và điều kiện làm căn cứ; **ASSUMPTION** cho tiền đề chưa xác minh; **PROPOSAL** cho lựa chọn được đề xuất. Tin nhắn trạng thái thông thường không cần nhãn. Worker và Primary thực hiện kiểm tra độc lập phù hợp với nhiệm vụ, đồng thời nêu rõ phần nào chưa được kiểm tra.

Primary xem xét báo cáo và sản phẩm có nội dung quan trọng, truy nguyên lỗi qua yêu cầu, kế hoạch đã thống nhất, phần triển khai và bằng chứng, yêu cầu sửa khi cần, rồi ghi nhận nghiệm thu kỹ thuật hoặc trở ngại. Việc review này không đòi hỏi chạy lại thường lệ mọi kiểm tra của Worker. Nghiệm thu kỹ thuật không thay cho đánh giá cuối cùng của bạn về mức độ phù hợp và không tạo thêm bước xin duyệt, trừ khi kế hoạch đã thống nhất quy định như vậy.

Các Worker chỉ chia sẻ với nhau phát hiện **VERIFIED** và đề xuất **PROPOSAL** đủ căn cứ. **ASSUMPTION** chỉ dành cho Worker sở hữu và Primary. Primary đọc báo cáo bàn giao trước (Level 1), kiểm tra bằng chứng gốc khi cần (Level 2) và thực hiện lại phần liên quan hoặc toàn bộ quy trình cần xác minh khi có căn cứ (Level 3).

Khi nhiều Worker cùng sửa và có nguy cơ xung đột, Primary phân bổ Git worktree riêng và review từng phần trước khi tích hợp. Nếu Worker gặp sự cố, Primary kiểm tra tiến trình và khả năng chạy lại an toàn rồi thử khởi động lại Worker. Nếu không khôi phục được, Worker thay thế làm lại nhiệm vụ từ đầu, giữ lịch sử xử lý và bằng chứng còn hiệu lực.

**Ví dụ.** Nếu bạn yêu cầu sửa lỗi installer, Worker tái hiện lỗi, sửa và báo cáo [các kiểm tra cùng bằng chứng](../../contexts/VERIFICATION_CONTEXT.md), bao gồm môi trường và điều kiện đã thử. Primary đối chiếu báo cáo và sản phẩm với tiêu chí đã thống nhất, rồi ghi nhận nghiệm thu kỹ thuật nếu đáp ứng. Mỗi vòng được thử tối đa ba phương án khác nhau, mỗi phương án một lần. Vòng hai cần căn cứ mới trong hướng đã duyệt. Sau hai vòng thất bại, Primary báo bạn và chờ quyết định. Đổi Worker không đặt lại giới hạn. Nếu bạn báo lỗi vẫn còn, cả nhóm xem lại yêu cầu ban đầu, kế hoạch, phần sửa và bằng chứng, sau đó khắc phục và kiểm tra lại.

Ngay trong prompt đầu tiên giao cho mỗi Worker, Primary yêu cầu Worker dùng tiếng Anh từ dòng cập nhật đầu tiên, kể cả trước khi đọc file dự án và khi giao diện hiển thị trực tiếp lời cập nhật đó trong cuộc trò chuyện của bạn. Primary vẫn báo cáo với bạn bằng tiếng Việt. Sản phẩm bàn giao giữ ngôn ngữ bạn yêu cầu và bằng chứng trích dẫn được giữ nguyên văn.

### Khi có trợ lý cá nhân

Với từng tin nhắn, Primary kiểm tra ai gửi và ai sẽ nhận phản hồi. Ví dụ, khi trợ lý cá nhân hỏi tiến độ, Primary trả lời bằng tiếng Anh. Nếu bạn hỏi tiếp ngay trong session đó, Primary trả lời bạn bằng tiếng Việt. Khi trao đổi lại với trợ lý, Primary dùng tiếng Anh. Trợ lý cũng dùng tiếng Việt khi nói trực tiếp với bạn.

Theo [quy tắc giao tiếp](../../contexts/COMMUNICATION_CONTEXT.md), Primary dựa vào thông tin người gửi và địa chỉ phản hồi do host cung cấp. Việc bạn trích dẫn lời giới thiệu của trợ lý không làm thay đổi ngôn ngữ hay được coi là phê duyệt. Nếu chưa rõ ai sẽ nhận phản hồi, Primary phải xác minh trước khi chia sẻ thông tin riêng tư. Kết nối trợ lý không cấp thêm quyền cho trợ lý.

## Các module của Core

Agent đọc Global Working Context trước, sau đó nạp từng module khi cần.

| Module | Khi nào dùng |
|---|---|
| [Orchestration](../../contexts/ORCHESTRATION_CONTEXT.md) | Chọn Worker, giao việc và theo dõi tiến độ |
| [Worker](../../contexts/WORKER_CONTEXT.md) | Worker đọc khi nhận việc. Primary chỉ đọc khi cần kiểm tra quy trình riêng của Worker |
| [Session](../../contexts/SESSION_CONTEXT.md) | Primary và Worker dùng chung khi phân công, lưu hồ sơ, khôi phục session và bàn giao |
| [Communication](../../contexts/COMMUNICATION_CONTEXT.md) | Trước khi các Worker trao đổi trực tiếp, Primary điều phối trao đổi giữa họ hoặc xử lý tin nhắn liên quan đến trợ lý cá nhân hay chưa rõ người gửi |
| [Interruption](../../contexts/INTERRUPTION_CONTEXT.md) | Khi phải chờ, tạm dừng, xử lý blocker, đổi kế hoạch, tiếp tục hoặc hủy việc |
| [Recovery](../../contexts/RECOVERY_CONTEXT.md) | Khi gặp lỗi, trước khi thử cách sửa hoặc tạo checkpoint quan trọng, khi cần khôi phục, thay Worker hoặc đánh giá năng lực |
| [Verification](../../contexts/VERIFICATION_CONTEXT.md) | Xác định tiêu chí nghiệm thu, chạy test và review kết quả |
| [Git](../../contexts/GIT_CONTEXT.md) | Làm việc với branch, commit, push và pull request |
| [File](../../contexts/FILE_CONTEXT.md) | Tạo, sửa, backup và dọn dẹp file |
| [Skill](../../contexts/SKILL_CONTEXT.md) | Chọn context chuyên ngành, kiểm tra và đồng bộ skill |
| [Installation](../../contexts/INSTALLATION_CONTEXT.md) | Cài đặt hoặc cập nhật Core |

Khi cài bằng `--project`, bạn sẽ thấy cấu trúc sau. Riêng `.agents/workers/` do Primary tạo khi cần lưu ghi chú cho session.

```text
project/
├── GLOBAL_WORKING_CONTEXT.md
├── contexts/                 # 11 Core modules
└── .agents/
    ├── scripts/              # Read-only skill comparison checks
    ├── skills/               # Bundled project skills
    └── workers/              # Optional private session notes; not installed by Core
```

Khi cài bằng `--agent`, installer lưu các module trong `agent-context-core/contexts/<hash>/` cạnh file hướng dẫn của Agent. Mỗi khi nội dung module thay đổi, installer tạo thư mục mới và giữ lại phiên bản cũ. Ba quy trình vận hành và script đi kèm nằm trong thư mục con `workflows/` của phiên bản này. Core đọc trực tiếp khi cần. Installer không đăng ký skill vào thư mục cá nhân của Agent. Khi các tài nguyên này thay đổi, installer cũng tạo phiên bản mới. Anthropic Skill Creator chỉ được cài theo project.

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

Ngoài Anthropic Skill Creator, Core có ba skill dùng cho các công việc sau.

| Skill | Khi nào dùng |
|---|---|
| [skill-sync](../../skills/skill-sync/SKILL.md) | So sánh thư mục skill chung và thư mục riêng đã xác nhận của Agent, xử lý khác biệt theo quyết định của bạn rồi kiểm tra lại. Core đọc trực tiếp quy trình này để tránh tự gọi lặp. |
| [git-worktree](../../skills/git-worktree/SKILL.md) | Kiểm tra baseline, tách workspace khi nhiều Worker cùng sửa, tích hợp kết quả và dọn dẹp Worktree khi an toàn. |
| [git-delivery](../../skills/git-delivery/SKILL.md) | Chuẩn bị branch, kiểm tra file đã stage và danh sách commit sắp đẩy, thực hiện riêng từng thao tác Git đã được cho phép. |

Script Worktree chỉ tạo workspace ở trạng thái detached HEAD khi chạy lệnh `create`. Script kiểm tra Git chỉ đọc thông tin cục bộ. Agent vẫn phải kiểm tra quyền hạn, kết quả và điều kiện dọn dẹp theo Core.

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

Coding, Research và Grading là các package riêng. Nếu installer của một package chỉ chép `GLOBAL_WORKING_CONTEXT.md`, Agent sẽ thiếu 11 module. Hãy kiểm tra thư mục `contexts/` trong dự án và đảm bảo các module cùng phiên bản với Global Working Context.

## Kiểm thử Core

Để xem những file nào sẽ được đưa vào package mà không tạo tarball, chạy lệnh sau.

```sh
npm pack --dry-run --json
```

Installer dùng các API có sẵn của Node.js và không cần cài thêm runtime dependency.
