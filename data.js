// ╔═══════════════════════════════════════════════════════════════════╗
// ║  ⚠️  FILE NÀY CẦN CHỈNH SỬA KHI THAY ĐỔI BÀI HỌC              ║
// ║                                                                   ║
// ║  Mỗi khi tạo bài mới, chỉ cần sửa 3 phần trong file này:        ║
// ║    1. CONFIG       — bật/tắt Google Sheet, cài sheetUrl          ║
// ║    2. EXERCISE_META — tiêu đề, chủ đề, hướng dẫn bài            ║
// ║    3. QUESTIONS    — danh sách câu hỏi + đáp án                  ║
// ║                                                                   ║
// ║  Không cần động vào script.js, style.css hay index.html.         ║
// ╚═══════════════════════════════════════════════════════════════════╝


// ┌───────────────────────────────────────────────────────────────────┐
// │  1 · CONFIG                                                       │
// │  sendToSheet: đổi thành true sau khi cấu hình sheetUrl           │
// └───────────────────────────────────────────────────────────────────┘

const CONFIG = {
  sheetUrl: "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec",
  sendToSheet: false,
  minNameLen: 2,
  toastMs: 3000,
};


// ┌───────────────────────────────────────────────────────────────────┐
// │  2 · EXERCISE META                                                │
// │  subject   — tên loại bài tập (hiển thị trên badge & tracking)   │
// │  topic     — tên Unit / chủ đề (hiển thị header trong game)      │
// │  instruction — câu hướng dẫn hiện ở màn hình đăng nhập           │
// └───────────────────────────────────────────────────────────────────┘

const EXERCISE_META = {
  subject: "Word Formation",
  topic: "UNIT 9 - SOCIAL ISSUES",
  instruction: "Fill in the blanks with the correct formation of the words.",
};


// ┌───────────────────────────────────────────────────────────────────┐
// │  3 · QUESTIONS DATA                                               │
// │                                                                   │
// │  Mỗi câu hỏi gồm:                                                │
// │    id      — số thứ tự câu                                        │
// │    hint    — từ/cụm từ gợi ý hiện trong ngoặc                    │
// │    parts   — mảng các đoạn câu:                                   │
// │               { text }        = văn bản thường                    │
// │               { blank, key }  = ô điền; key = chỉ số đáp án      │
// │    answers — mảng đáp án chấp nhận (theo thứ tự key)             │
// │                                                                   │
// │  Chấp nhận: không phân biệt hoa/thường, bỏ khoảng trắng thừa.  │
// └───────────────────────────────────────────────────────────────────┘

const QUESTIONS = [



  {
    id: 1,
    hint: "development",
    parts: [
      { text: "This programme helps young people " },
      { blank: true, key: 0 },
      { text: " job skills." }
    ],
    answers: ["develop"]
  },
  {
    id: 2,
    hint: "develop",
    parts: [
      { text: "The " },
      { blank: true, key: 0 },
      { text: " of social skills is important for teenagers." }
    ],
    answers: ["development"]
  },
  {
    id: 3,
    hint: "poor",
    parts: [
      { text: "Many teenagers in Africa live in " },
      { blank: true, key: 0 },
      { text: "." }
    ],
    answers: ["poverty"]
  },
  {
    id: 4,
    hint: "poverty",
    parts: [
      { text: "He comes from a " },
      { blank: true, key: 0 },
      { text: " family." }
    ],
    answers: ["poor"]
  },
  {
    id: 5,
    hint: "poor",
    parts: [
      { text: "He did " },
      { blank: true, key: 0 },
      { text: " in the exam." }
    ],
    answers: ["poorly"]
  },
  {
    id: 6,
    hint: "anxious",
    parts: [
      { text: "Social pressure can cause " },
      { blank: true, key: 0 },
      { text: "." }
    ],
    answers: ["anxiety"]
  },
  {
    id: 7,
    hint: "anxiety",
    parts: [
      { text: "She feels " },
      { blank: true, key: 0 },
      { text: " about her future." }
    ],
    answers: ["anxious"]
  },
  {
    id: 8,
    hint: "social",
    parts: [
      { text: "Modern " },
      { blank: true, key: 0 },
      { text: " is changing quickly." }
    ],
    answers: ["society"]
  },
  {
    id: 9,
    hint: "social",
    parts: [
      { text: "Teenagers need to " },
      { blank: true, key: 0 },
      { text: " with others." }
    ],
    answers: ["socialise"]
  },
  {
    id: 10,
    hint: "society",
    parts: [
      { text: "Teenagers face many " },
      { blank: true, key: 0 },
      { text: " problems." }
    ],
    answers: ["social"]
  },
  {
    id: 11,
    hint: "bullying",
    parts: [
      { text: "Older students " },
      { blank: true, key: 0 },
      { text: " younger students at school." }
    ],
    answers: ["bully"]
  },
  {
    id: 12,
    hint: "bullying",
    parts: [
      { text: "He is a " },
      { blank: true, key: 0 },
      { text: "." }
    ],
    answers: ["bully"]
  },
  {
    id: 13,
    hint: "bully",
    parts: [
      { text: "" },
      { blank: true, key: 0 },
      { text: " is a serious problem in schools." }
    ],
    answers: ["Bullying"]
  },
  {
    id: 14,
    hint: "happiness",
    parts: [
      { text: "She feels " },
      { blank: true, key: 0 },
      { text: " today." }
    ],
    answers: ["happy"]
  },
  {
    id: 15,
    hint: "happy",
    parts: [
      { text: "The children played " },
      { blank: true, key: 0 },
      { text: " in the park." }
    ],
    answers: ["happily"]
  },
  {
    id: 16,
    hint: "happy",
    parts: [
      { text: "Achieving the goals brings her " },
      { blank: true, key: 0 },
      { text: "." }
    ],
    answers: ["happiness"]
  },
  {
    id: 17,
    hint: "suggest",
    parts: [
      { text: "He gave me a useful " },
      { blank: true, key: 0 },
      { text: "." }
    ],
    answers: ["suggestion"]
  },
  {
    id: 18,
    hint: "suggestion",
    parts: [
      { text: "I " },
      { blank: true, key: 0 },
      { text: " studying in the morning." }
    ],
    answers: ["suggest"]
  }








];
