# Global Working Context — Update Note

**Trạng thái:** Bản cập nhật đang chờ push lên GitHub
**Phạm vi:** Agent Context Core — `GLOBAL_WORKING_CONTEXT.md`
**Branch dự kiến:** `feat/core-workflow-optimization`

## 1. Tổng quan

Bản cập nhật chuyển Global Core từ bộ quy tắc làm việc chung thành một bộ quy tắc vận hành rõ ràng hơn cho AI agent, đặc biệt khi điều phối nhiều worker, xử lý tác vụ dài, sử dụng công cụ và thực hiện thao tác Git.

Mục tiêu là giảm việc hỏi lại không cần thiết, hạn chế công việc trùng lặp, giữ ngữ cảnh và bằng chứng khi chuyển giao, đồng thời bảo đảm agent không tự mở rộng quyền hoặc tuyên bố hoàn thành khi chưa kiểm chứng. Đây là thay đổi về hướng dẫn hành vi, không phải bổ sung công cụ hay khả năng mới cho runtime.

## 2. So sánh bản cũ và bản mới

| Hạng mục | Bản cũ (`main`) | Bản mới | Lý do thay đổi |
|---|---|---|---|
| Quyết định & làm rõ yêu cầu | Hỏi khi yêu cầu mơ hồ; tái sử dụng phê duyệt. | Kiểm tra ngữ cảnh, quyết định cũ và bằng chứng trước khi hỏi; phân biệt công việc phụ thuộc và độc lập; không tự gia hạn quyền. | Tránh hỏi lặp, nhưng không biến giả định thành sự cho phép. |
| Điều phối worker | Ưu tiên phân công và review. | Strict Delegation, Dynamic Allocation, hợp đồng giao việc, quản lý giới hạn worker, quyền sở hữu tài nguyên và xung đột. | Giảm công việc trùng lặp, tránh nhiều worker sửa cùng một tài nguyên và tránh tạo worker quá mức. |
| Review của primary | Primary xem kết quả worker. | Primary phải trực tiếp review sản phẩm, bằng chứng, tiêu chí chấp nhận và kết quả tích hợp. Review độc lập chỉ bổ trợ. | Không nhầm báo cáo tự kiểm tra của worker với việc nghiệm thu cuối cùng. |
| Pause / Cancel / Redirect | Dừng khi người dùng yêu cầu. | Dừng đúng phạm vi, giữ phần việc hợp lệ, báo tác vụ không thể dừng và kiểm tra trạng thái trước khi tiếp tục. | Hạn chế mất tiến độ, ghi đè hoặc rollback ngoài quyền. |
| Workflow & reasoning | Cấu hình phiên và ba mức reasoning. | Điều chỉnh độ sâu quy trình theo rủi ro; phân biệt Fixed, Adaptive, Host-managed; đánh giá lại effort trong giới hạn được phép. | Dùng mức suy luận đủ cho nhiệm vụ, không tự đổi model/effort hoặc dùng effort cao để bù thiếu quyền hay dữ liệu. |
| Context & token | Đọc có mục tiêu, tránh đọc lại. | Kiểm tra độ mới của bằng chứng; giữ cả bằng chứng trái chiều, lỗi và giới hạn; khôi phục đầy đủ Core sau compaction/handoff trước khi làm việc dự án. | Giảm xử lý lặp và mất thông tin mà không hy sinh độ chính xác. |
| Quản lý file | Tạo file đúng phạm vi, tránh tài liệu thừa. | Quy định vị trí output, bảo vệ file hiện có, file tạm, backup, cleanup và tài liệu. | Tránh sinh file không cần thiết, mất dữ liệu hoặc xóa nhầm công việc của người khác. |
| Security & Confidentiality | Chủ yếu bảo vệ dữ liệu nhạy cảm khi commit/push. | Least privilege, bảo vệ credential, truyền dữ liệu ra ngoài, phân cấp chỉ dẫn, prompt injection, xử lý sự cố và thao tác rủi ro cao. | Bảo vệ dữ liệu trong toàn bộ vòng đời tác vụ, kể cả khi dùng MCP, HTTP hoặc cloud. |
| Verification & Reporting | Kiểm tra thay đổi trước commit/push. | Áp dụng cả với review và investigation; chọn kiểm tra theo tiêu chí chấp nhận; bảo vệ tính toàn vẹn test; báo rõ kết quả và giới hạn. | Phân biệt đã triển khai với đã xác minh; tránh báo thành công chỉ vì build pass. |
| Git Workflow | Branch riêng từ `main`, hướng PR về `main`. | Mặc định có nhánh phát triển; chỉ tách feature branch khi cần; kiểm tra staged/outgoing changes; phân quyền từng thao tác Git. | Hỗ trợ dự án nhiều tính năng, giảm rủi ro trên stable và ngăn push nhầm nội dung. |
| Usage Instructions | Nạp Core và context liên quan. | Tái sử dụng Core đã được host nạp đầy đủ; tải domain/skill trước phần việc cần chúng; Project Context do người dùng thiết lập. | Giữ tính mô-đun, tránh tải thừa hoặc tự suy diễn quy tắc dự án. |
| Guided delegation & recovery | Thiếu hướng dẫn sửa cụ thể; nguyên nhân lỗi bị phân loại lặp; bất đồng có thể dựa vào thẩm quyền hoặc confidence. | Correction dựa trên findings; reasoning xét phần việc còn lại; bất đồng kỹ thuật giải quyết bằng requirements, evidence và verification. | Giảm điều tra/escalation lặp mà không bỏ primary review hay Strict Delegation. |

## 3. Người dùng sẽ thấy gì khác?

- **Khi yêu cầu một tính năng:** agent xem lại quyết định đã có, tự xử lý lựa chọn nhỏ và chỉ hỏi khi có vấn đề thực sự cần người dùng quyết định.
- **Khi dùng nhiều agent:** primary phân chia việc theo phụ thuộc, rủi ro và năng lực worker; không mặc định phải tạo nhiều worker, cũng không bỏ qua delegation chỉ vì việc đơn giản.
- **Khi tác vụ bị gián đoạn:** agent giữ phần việc hợp lệ, báo trạng thái và khôi phục context cần thiết trước khi tiếp tục; dừng không đồng nghĩa với xóa hoặc hoàn tác.
- **Khi báo hoàn thành:** agent nêu những gì đã làm, đã kiểm tra, chưa kiểm tra và còn bị chặn. Ví dụ, build thành công không tự chứng minh tính năng chạy đúng.
- **Khi review phát hiện worker sai:** primary có thể đưa cause, remedy, location và acceptance criteria; worker sửa phần còn lại thay vì điều tra lại điều đã giải quyết. Nếu worker đưa evidence mâu thuẫn, primary đánh giá lại trước khi yêu cầu correction.
- **Khi sử dụng Git:** với workflow mặc định, thay đổi nhỏ có thể làm trực tiếp trên `dev`; tính năng lớn có thể tách từ `dev` rồi tích hợp lại. Commit, push, PR, merge và xóa branch vẫn cần quyền tương ứng; quy ước riêng của dự án được tôn trọng.

## 4. Tính tương thích và giới hạn

Core vẫn dùng chung cho Coding, Research, Grading và các dự án khác; không thay thế domain-specific skills. Quy tắc ngôn ngữ, việc bảo toàn quyền của người dùng và nguyên tắc chính xác hơn tiết kiệm token vẫn được duy trì. Phần nickname có thay đổi cấu hình cá nhân, không phải cải tiến workflow.

Core hiện có 160 dòng logic, 114 dòng không trống, 28.982 Unicode code points và 28.988 byte UTF-8 sau chuẩn hóa LF. Không có token benchmark; behavioral benchmark chưa chứng minh usage giảm hoặc correctness tăng.

Các quy tắc về worker, reasoning và dừng tác vụ chỉ áp dụng trong giới hạn quyền và khả năng runtime thực sự cung cấp. Core không tự cấp thêm công cụ, model hoặc quyền truy cập. Bản cập nhật đã có commit local theo báo cáo, nhưng push bị HTTP 403; chưa phải bản phát hành công khai.

## Nguồn đối chiếu

- Bản cũ: [GLOBAL_WORKING_CONTEXT.md trên GitHub (`main`)](https://github.com/AI-Agent-Context/agent-context-core/blob/main/GLOBAL_WORKING_CONTEXT.md), bản hiển thị truy xuất được tại thời điểm đối chiếu.
- Bản mới: `GLOBAL_WORKING_CONTEXT.md` trong repository. HEAD local `a969ee33a709a16f0a128f895c83a44780024db8`; push chưa thành công (HTTP 403). Các số liệu được đo từ working tree hiện tại.
- Lý do và lợi ích trong note là phân tích từ khác biệt nội dung, chưa phải kết quả benchmark. Không đối chiếu một commit SHA cố định cho bản cũ.
